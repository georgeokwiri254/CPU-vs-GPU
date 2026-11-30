/* ============================================================================
 * SILICON EMPIRE - research and rivals from 1976 to 2006 (loaded after data.js)
 * Real dates and milestones; costs, RP and effects are game values (SIM/EST).
 * New effect keys (engine.applyEffect): unlock (product line), waferCm2, waferCostMult,
 * theta (cooling, °C per watt), psuW (power supply watts), cpiMult, transistorsMult.
 * ==========================================================================*/
(function (SE) {
  const R = (o) => SE.RESEARCH.push(o);
  // ---------------------------------------------------------------- late 1970s
  R({ id: 'mcu', name: 'Single-chip microcontroller', cat: 'Architecture', cost: 90000, rp: 900, days: 90, eng: 4, p: 0.7, year: 1976, req: ['nmos'],
    principle: 'Put the CPU, ROM, RAM and I/O on ONE chip. Intel\'s 8048 (1976) and TI\'s TMS1000 made cheap controllers for keyboards, toys, cars and appliances.',
    gain: 'Unlocks the 🔌 Microcontroller product line (huge volumes, low prices).', diff: 'High', apps: 'Appliances, keyboards, cars, toys', lab: 'Mixed logic + memory design team', eff: { unlock: 'mcu', transistors: 1500 } });
  R({ id: 'hmos', name: 'HMOS 3 µm high-performance NMOS', cat: 'Process', cost: 150000, rp: 1500, days: 120, eng: 5, p: 0.65, year: 1977, req: ['nmos'],
    principle: 'Scale NMOS transistors down to about 3 µm with a single +5 V supply (Intel HMOS, 1977). Smaller gates switch faster and use less power each.',
    gain: 'Features 3 µm, single 5 V supply, clock about 2.2× faster, defects −50%.', diff: 'Very high', apps: 'All chips', lab: 'Projection aligner, ion implanter', eff: { featureUm: 3, voltage: 5, maxKHzMult: 2.2, defectMult: 0.5 } });
  R({ id: 'bits16', name: '16-bit architecture', cat: 'Architecture', cost: 250000, rp: 2500, days: 150, eng: 6, p: 0.6, year: 1978, req: ['hmos', 'stack'],
    principle: 'Registers, ALU and data bus 16 bits wide, and a 20-bit address bus to reach 1 MB of memory. The Intel 8086 (June 1978) started the x86 family.',
    gain: '8 → 16 bits: about 2× work per instruction, 1 MB address space. Opens business computers.', diff: 'Very high', apps: 'Business computers, the coming PC', lab: 'Large design team, logic simulator', eff: { bits: 16, regs: 16, transistors: 25000 } });
  R({ id: 'muldiv', name: 'Hardware multiply & divide', cat: 'Logic', cost: 80000, rp: 800, days: 80, eng: 3, p: 0.75, year: 1978, req: ['bits16'],
    principle: 'Instead of looping through shift-and-add in software, a multiplier array does a whole multiplication in a few clocks.',
    gain: 'Arithmetic +50%: much faster maths and graphics.', diff: 'Medium', apps: 'Spreadsheets, engineering, graphics', lab: 'Logic simulator', eff: { arith: 0.5, transistors: 4000 } });
  R({ id: 'compiler', name: 'C compiler & operating-system support', cat: 'Software', cost: 60000, rp: 600, days: 70, eng: 2, p: 0.8, year: 1979, req: ['software', 'bits16'],
    principle: 'High-level languages (C, Pascal) and operating systems (CP/M-86, later MS-DOS and Unix) let programmers write once and sell to everyone who owns your chip.',
    gain: 'Software support +1, demand +10%.', diff: 'Medium', apps: 'Every customer', lab: 'Minicomputer for compiler work', eff: { software: 1, demand: 0.1 } });
  R({ id: 'wafer4', name: '100 mm (4-inch) wafers', cat: 'Process', cost: 200000, rp: 1200, days: 100, eng: 4, p: 0.75, year: 1979, req: ['hmos'],
    principle: 'A bigger wafer holds many more chips for not much more processing cost. 100 mm wafers spread in the late 1970s.',
    gain: 'Wafer area ×4 (78.5 cm²) for about 2.2× the cost per wafer: much cheaper chips.', diff: 'High', apps: 'Cost of every chip', lab: 'New furnaces and steppers', eff: { waferCm2: 78.5, waferCostMult: 2.2 } });
  // ---------------------------------------------------------------- 1980s
  R({ id: 'smps', name: 'Switching power supply', cat: 'Circuit', cost: 50000, rp: 400, days: 50, eng: 2, p: 0.85, year: 1980, req: ['clkgen'],
    principle: 'A switching supply chops the input thousands of times a second and uses a small transformer. Much more power from a small, cool box. The 1981 IBM PC had a 63.5 W supply.',
    gain: 'Power supply 65 W: room for faster, hungrier chips.', diff: 'Medium', apps: 'All systems', lab: 'Power lab', eff: { psuW: 65, reliability: 0.02 } });
  R({ id: 'pcplat', name: 'PC platform & support chips', cat: 'Software', cost: 300000, rp: 2000, days: 120, eng: 4, p: 0.75, year: 1981, req: ['bits16', 'compiler'],
    principle: 'The IBM PC (August 1981) used an off-the-shelf Intel 8088 and open expansion slots. Whoever supplies the PC processor rides the biggest wave in computing.',
    gain: 'Unlocks the 🖥️ Desktop PC processor product line, demand +15%.', diff: 'High', apps: 'Personal computers', lab: 'Systems lab', eff: { unlock: 'pc', demand: 0.15 } });
  R({ id: 'pga', name: 'Ceramic pin-grid-array package', cat: 'Circuit', cost: 70000, rp: 600, days: 60, eng: 2, p: 0.8, year: 1982, req: ['bits16'],
    principle: 'A square ceramic package with pins underneath (PGA) gives room for 68+ pins and spreads heat far better than a narrow DIP.',
    gain: 'Thermal resistance 90 → 30 °C/W: chips run much cooler.', diff: 'Medium', apps: 'High-end CPUs', lab: 'Packaging lab', eff: { theta: 30 } });
  R({ id: 'mmu', name: 'Memory management & protected mode', cat: 'Architecture', cost: 400000, rp: 3000, days: 150, eng: 6, p: 0.6, year: 1982, req: ['bits16'],
    principle: 'Hardware that gives each program its own protected memory, so one crash cannot take down the whole machine. The Intel 80286 (1982) brought it to PCs.',
    gain: 'Multitasking support: demand +10%, about 15% faster (fewer software checks).', diff: 'Very high', apps: 'Multi-user and multitasking systems', lab: 'Logic simulator', eff: { transistors: 100000, demand: 0.1, cpiMult: 0.85 } });
  R({ id: 'cmos', name: 'CMOS 1.5 µm process', cat: 'Process', cost: 600000, rp: 4000, days: 160, eng: 6, p: 0.6, year: 1984, req: ['hmos'],
    principle: 'CMOS pairs an NMOS with a PMOS transistor so almost no current flows when idle. Power dropped so much that every chip moved to CMOS.',
    gain: 'Features 1.5 µm, clock ×2, defects −50%, far less wasted power.', diff: 'Very high', apps: 'All chips', lab: 'Twin-well CMOS line', eff: { featureUm: 1.5, maxKHzMult: 2, defectMult: 0.5 } });
  R({ id: 'wafer6', name: '150 mm (6-inch) wafers', cat: 'Process', cost: 800000, rp: 3000, days: 120, eng: 4, p: 0.75, year: 1985, req: ['wafer4', 'cmos'],
    principle: 'Each step up in wafer size cuts the cost per chip by roughly a third. 150 mm became standard in the mid-1980s.',
    gain: 'Wafer area 177 cm² (×2.25) for 1.8× the cost per wafer, defects −30%.', diff: 'High', apps: 'Cost of every chip', lab: 'New fab tools', eff: { waferCm2: 177, waferCostMult: 1.8, defectMult: 0.7 } });
  R({ id: 'bits32', name: '32-bit architecture', cat: 'Architecture', cost: 1500000, rp: 8000, days: 200, eng: 8, p: 0.55, year: 1985, req: ['mmu', 'cmos'],
    principle: '32-bit registers and addresses reach 4 GB of memory. The Intel 80386 (October 1985, 275,000 transistors) made 32-bit computing mainstream.',
    gain: '16 → 32 bits; unlocks the 🗄️ Workstation & server CPU product line.', diff: 'Extreme', apps: 'Workstations, servers, Windows', lab: 'Big design team, hardware emulator', eff: { bits: 32, regs: 32, transistors: 150000, unlock: 'work' } });
  R({ id: 'cache', name: 'On-chip cache memory', cat: 'Memory', cost: 1200000, rp: 7000, days: 160, eng: 6, p: 0.6, year: 1987, req: ['bits32'],
    principle: 'Main memory is far slower than the CPU. A small, fast cache on the chip keeps recently used data close; most reads then hit the cache. The 486 (1989) had 8 KB.',
    gain: 'About 40% faster: most memory waits disappear.', diff: 'Very high', apps: 'All programs', lab: 'SRAM design team', eff: { cpiMult: 0.6, transistors: 600000 } });
  R({ id: 'pipeline', name: 'Pipelining', cat: 'Architecture', cost: 1500000, rp: 8000, days: 180, eng: 7, p: 0.6, year: 1989, req: ['cache'],
    principle: 'Like an assembly line: while one instruction executes, the next is decoded and the one after is fetched. The 486 finished most instructions in one clock.',
    gain: 'About 2× more instructions per clock (4 → 2 clocks each), clock rating ×2.', diff: 'Extreme', apps: 'All programs', lab: 'Timing analysis tools', eff: { clocksPerCycle: -2, maxKHzMult: 2 } });
  R({ id: 'fpu', name: 'On-chip floating-point unit', cat: 'Logic', cost: 900000, rp: 5000, days: 140, eng: 5, p: 0.7, year: 1989, req: ['cache'],
    principle: 'Decimal-point maths (floating point) used to need a separate co-processor chip (8087). The 486DX put it on the CPU.',
    gain: 'Arithmetic +100%: engineering, 3D and spreadsheets fly.', diff: 'High', apps: 'CAD, science, games', lab: 'Numerics team', eff: { arith: 1, transistors: 300000 } });
  R({ id: 'heatsink', name: 'Aluminium heat sink', cat: 'Circuit', cost: 120000, rp: 800, days: 60, eng: 2, p: 0.85, year: 1989, req: ['pga'],
    principle: 'Metal fins glued to the package spread heat into the air. Needed once CPUs passed a few watts.',
    gain: 'Thermal resistance 30 → 8 °C/W.', diff: 'Low', apps: 'Desktop CPUs', lab: 'Thermal lab', eff: { theta: 8 } });
  // ---------------------------------------------------------------- 1990s
  R({ id: 'submicron', name: '0.8 µm BiCMOS process', cat: 'Process', cost: 3000000, rp: 12000, days: 200, eng: 8, p: 0.6, year: 1991, req: ['cmos', 'wafer6'],
    principle: 'Features below one micrometre. Intel\'s first Pentiums (1993) were made at 0.8 µm with 3.1 million transistors.',
    gain: 'Features 0.8 µm, clock ×2.5, defects −40%.', diff: 'Extreme', apps: 'All chips', lab: 'Deep-UV steppers', eff: { featureUm: 0.8, maxKHzMult: 2.5, defectMult: 0.6 } });
  R({ id: 'wafer8', name: '200 mm (8-inch) wafers', cat: 'Process', cost: 5000000, rp: 10000, days: 180, eng: 6, p: 0.7, year: 1992, req: ['submicron'],
    principle: '200 mm wafers became the workhorse of the 1990s fabs.',
    gain: 'Wafer area 314 cm² (×1.8) for 1.5× the cost per wafer, defects −30%.', diff: 'High', apps: 'Cost of every chip', lab: 'New fab', eff: { waferCm2: 314, waferCostMult: 1.5, defectMult: 0.7 } });
  R({ id: 'superscalar', name: 'Superscalar execution', cat: 'Architecture', cost: 6000000, rp: 20000, days: 220, eng: 10, p: 0.55, year: 1993, req: ['pipeline', 'fpu'],
    principle: 'Two or more pipelines side by side, so the CPU starts several instructions per clock. The Pentium (March 1993) had two integer pipelines.',
    gain: 'About 1.8× faster per clock.', diff: 'Extreme', apps: 'All programs', lab: 'Hardware emulation farm', eff: { cpiMult: 0.55, transistors: 1900000, maxKHzMult: 1.3 } });
  R({ id: 'fan', name: 'Active fan cooling', cat: 'Circuit', cost: 300000, rp: 1500, days: 60, eng: 2, p: 0.85, year: 1993, req: ['heatsink'],
    principle: 'A small fan on the heat sink pushes air through the fins, removing heat many times faster.',
    gain: 'Thermal resistance 8 → 1.5 °C/W.', diff: 'Low', apps: 'Desktop CPUs', lab: 'Thermal lab', eff: { theta: 1.5 } });
  R({ id: 'psu200', name: 'ATX 200 W power supply', cat: 'Circuit', cost: 250000, rp: 1500, days: 60, eng: 2, p: 0.85, year: 1993, req: ['smps'],
    principle: 'Bigger switching supplies with more 5 V and 3.3 V current for faster CPUs and graphics cards.',
    gain: 'Power supply 200 W.', diff: 'Low', apps: 'All systems', lab: 'Power lab', eff: { psuW: 200 } });
  R({ id: 'v33', name: '0.35 µm, 3.3 V low-voltage process', cat: 'Process', cost: 12000000, rp: 30000, days: 220, eng: 10, p: 0.6, year: 1995, req: ['submicron', 'wafer8'],
    principle: 'Smaller transistors need a lower voltage, and power falls with voltage squared. Lower power also opened laptops.',
    gain: 'Features 0.35 µm, 3.3 V, clock ×2.5, defects −40%. Unlocks the 💻 Laptop processor product line.', diff: 'Extreme', apps: 'All chips, laptops', lab: 'DUV lithography', eff: { featureUm: 0.35, voltage: 3.3, maxKHzMult: 2.5, defectMult: 0.6, unlock: 'laptop' } });
  R({ id: 'ooo', name: 'Out-of-order execution', cat: 'Architecture', cost: 15000000, rp: 40000, days: 240, eng: 12, p: 0.55, year: 1995, req: ['superscalar'],
    principle: 'The CPU looks ahead and runs instructions whose data is ready instead of waiting in line. Pentium Pro (1995, 5.5 M transistors).',
    gain: 'About 1.25× faster per clock.', diff: 'Extreme', apps: 'All programs, servers', lab: 'Huge simulation farm', eff: { cpiMult: 0.8, transistors: 2400000, maxKHzMult: 1.2 } });
  R({ id: 'gpu3d', name: '3D graphics accelerator', cat: 'Architecture', cost: 10000000, rp: 25000, days: 200, eng: 10, p: 0.6, year: 1996, req: ['superscalar'],
    principle: 'Dedicated hardware draws textured 3D triangles far faster than a CPU. 3dfx Voodoo (1996) and NVIDIA GeForce 256 (1999, the first chip sold as a "GPU").',
    gain: 'Unlocks the 🎮 Graphics chip (GPU) product line.', diff: 'Extreme', apps: 'Games, CAD', lab: 'Graphics team', eff: { unlock: 'gpu' } });
  R({ id: 'simd', name: 'SIMD multimedia instructions', cat: 'Logic', cost: 8000000, rp: 20000, days: 160, eng: 8, p: 0.7, year: 1997, req: ['superscalar'],
    principle: 'One instruction works on several numbers at once (Single Instruction, Multiple Data): Intel MMX (1997), SSE (1999). Great for audio, video and 3D.',
    gain: 'Arithmetic +100%, demand +10%.', diff: 'High', apps: 'Multimedia, games', lab: 'Media team', eff: { arith: 1, demand: 0.1, transistors: 2000000 } });
  R({ id: 'cu018', name: '0.18 µm copper interconnect', cat: 'Process', cost: 40000000, rp: 60000, days: 240, eng: 12, p: 0.55, year: 1999, req: ['v33'],
    principle: 'Copper wires carry signals with less resistance than aluminium (IBM, 1997). Combined with 0.18 µm transistors and 1.8 V, clocks reached 1 GHz in 2000.',
    gain: 'Features 0.18 µm, 1.8 V, clock ×3, defects −30%, room for on-chip L2 cache.', diff: 'Extreme', apps: 'All chips', lab: 'Copper damascene line', eff: { featureUm: 0.18, voltage: 1.8, maxKHzMult: 3, defectMult: 0.7, transistors: 20000000 } });
  // ---------------------------------------------------------------- 2000s
  R({ id: 'deeppipe', name: 'Deep pipeline & high clocks', cat: 'Circuit', cost: 30000000, rp: 50000, days: 200, eng: 10, p: 0.6, year: 2000, req: ['cu018', 'ooo'],
    principle: 'Cut each instruction into many tiny steps so the clock can tick faster (Pentium 4, 2000: 20 stages, 1.5 GHz). Costs a little efficiency per clock.',
    gain: 'Clock ×2.5, but 10% more clocks per instruction.', diff: 'Extreme', apps: 'Desktop PCs', lab: 'Circuit team', eff: { maxKHzMult: 2.5, cpiMult: 1.1, transistors: 14000000 } });
  R({ id: 'psu400', name: '400 W power supply', cat: 'Circuit', cost: 1000000, rp: 3000, days: 60, eng: 2, p: 0.85, year: 2001, req: ['psu200'],
    principle: 'Separate 12 V rails feed the CPU voltage regulators (ATX12V, 2000).',
    gain: 'Power supply 400 W.', diff: 'Low', apps: 'All systems', lab: 'Power lab', eff: { psuW: 400 } });
  R({ id: 'wafer12', name: '300 mm (12-inch) wafers', cat: 'Process', cost: 80000000, rp: 60000, days: 240, eng: 10, p: 0.6, year: 2001, req: ['cu018'],
    principle: 'A 300 mm wafer has 2.25× the area of a 200 mm one. The first 300 mm fabs opened around 2001.',
    gain: 'Wafer area 707 cm² (×2.25) for 1.6× the cost per wafer, defects −30%.', diff: 'Extreme', apps: 'Cost of every chip', lab: 'New 300 mm fab', eff: { waferCm2: 707, waferCostMult: 1.6, defectMult: 0.7 } });
  R({ id: 'bits64', name: '64-bit extensions', cat: 'Architecture', cost: 50000000, rp: 80000, days: 240, eng: 12, p: 0.6, year: 2003, req: ['deeppipe'],
    principle: '64-bit registers and addresses beyond 4 GB of memory. AMD64 (Opteron and Athlon 64, 2003) extended x86 instead of replacing it.',
    gain: '32 → 64 bits, demand +15%.', diff: 'Extreme', apps: 'Servers, big databases', lab: 'Big design team', eff: { bits: 64, demand: 0.15, transistors: 60000000 } });
  R({ id: 'heatpipe', name: 'Heat-pipe tower coolers', cat: 'Circuit', cost: 2000000, rp: 5000, days: 80, eng: 3, p: 0.85, year: 2003, req: ['fan'],
    principle: 'Sealed copper pipes with a little liquid inside carry heat away by boiling and condensing, much better than solid metal.',
    gain: 'Thermal resistance 1.5 → 0.4 °C/W.', diff: 'Medium', apps: 'Hot desktop and server CPUs', lab: 'Thermal lab', eff: { theta: 0.4 } });
  R({ id: 'nm90', name: '90 nm strained silicon', cat: 'Process', cost: 150000000, rp: 120000, days: 260, eng: 14, p: 0.55, year: 2003, req: ['wafer12'],
    principle: 'Stretching the silicon crystal lets electrons move faster. Intel 90 nm (2003).',
    gain: 'Features 90 nm, 1.3 V, clock ×1.4, defects −20%.', diff: 'Extreme', apps: 'All chips', lab: '193 nm lithography', eff: { featureUm: 0.09, voltage: 1.3, maxKHzMult: 1.4, defectMult: 0.8 } });
  R({ id: 'multicore', name: 'Dual-core processors', cat: 'Architecture', cost: 120000000, rp: 150000, days: 260, eng: 14, p: 0.6, year: 2005, req: ['bits64', 'nm90'],
    principle: 'Clocks hit a heat wall, so two complete CPU cores went onto one chip (Athlon 64 X2 and Pentium D, 2005). Twice the work if the software uses both.',
    gain: 'About 1.8× throughput, 2× transistors. Unlocks the 🏢 Data-center processor line.', diff: 'Extreme', apps: 'Everything multitasking, servers', lab: 'Huge design team', eff: { cpiMult: 0.55, transistorsMult: 2, unlock: 'dc' } });
  R({ id: 'nm65', name: '65 nm process', cat: 'Process', cost: 250000000, rp: 200000, days: 260, eng: 14, p: 0.55, year: 2006, req: ['nm90'],
    principle: 'Smaller again: the Core 2 Duo (2006) was made at 65 nm with 291 million transistors.',
    gain: 'Features 65 nm, 1.2 V, clock ×1.1, defects −10%.', diff: 'Extreme', apps: 'All chips', lab: 'Immersion-ready 193 nm tools', eff: { featureUm: 0.065, voltage: 1.2, maxKHzMult: 1.1, defectMult: 0.9 } });

  // ---------------------------------------------------------------- rival processors (REAL specs, EST prices). Older ones leave the market.
  const end = { i4004: 1981, i8008: 1980, tms1000: 1990, i8080: 1985, m6800: 1985, m6502: 1992, z80: 1995, i8086: 1990, m68000: 1995 };
  SE.RIVAL_CPUS.forEach(r => { if (end[r.id]) r.to = end[r.id]; });
  const V = (o) => SE.RIVAL_CPUS.push(Object.assign({ clocksPerCycle: 1, prov: 'REAL specs, EST price' }, o));
  V({ id: 'i80286', name: 'Intel 80286', maker: 'Intel', date: '1982-02-01', to: 1994, bits: 16, kHz: 8000, avgCycles: 4.5, regs: 8, arith: 1.5, transistors: 134000, feature: 1.5, price: 360, appeal: 1.3, note: 'Protected mode. IBM PC/AT (1984).' });
  V({ id: 'i80386', name: 'Intel 80386', maker: 'Intel', date: '1985-10-17', to: 1997, bits: 32, kHz: 16000, avgCycles: 4.4, regs: 8, arith: 1.6, transistors: 275000, feature: 1.5, price: 299, appeal: 1.3, note: 'First 32-bit x86. Compaq Deskpro 386 (1986).' });
  V({ id: 'i80486', name: 'Intel 486DX', maker: 'Intel', date: '1989-04-10', to: 2000, bits: 32, kHz: 33000, avgCycles: 2, regs: 8, arith: 2.6, transistors: 1200000, feature: 1, price: 950, appeal: 1.3, note: 'On-chip cache and FPU, pipelined.' });
  V({ id: 'am386', name: 'AMD Am386', maker: 'AMD', date: '1991-03-01', to: 1996, bits: 32, kHz: 40000, avgCycles: 4.4, regs: 8, arith: 1.6, transistors: 275000, feature: 1, price: 280, appeal: 1.1, note: 'Faster, cheaper 386 clone.' });
  V({ id: 'pentium', name: 'Intel Pentium', maker: 'Intel', date: '1993-03-22', to: 2002, bits: 32, kHz: 66000, avgCycles: 1, regs: 8, arith: 3, transistors: 3100000, feature: 0.8, price: 878, appeal: 1.4, note: 'Superscalar: two pipelines.' });
  V({ id: 'ppro', name: 'Intel Pentium Pro', maker: 'Intel', date: '1995-11-01', to: 2000, bits: 32, kHz: 200000, avgCycles: 0.8, regs: 8, arith: 3, transistors: 5500000, feature: 0.35, price: 1325, appeal: 1.2, note: 'Out-of-order execution; servers.' });
  V({ id: 'k6', name: 'AMD K6', maker: 'AMD', date: '1997-04-02', to: 2002, bits: 32, kHz: 233000, avgCycles: 0.8, regs: 8, arith: 3.5, transistors: 8800000, feature: 0.35, price: 476, appeal: 1.2, note: 'From AMD\'s NexGen purchase.' });
  V({ id: 'p2', name: 'Intel Pentium II', maker: 'Intel', date: '1997-05-07', to: 2003, bits: 32, kHz: 300000, avgCycles: 0.75, regs: 8, arith: 4, transistors: 7500000, feature: 0.35, price: 1981, appeal: 1.3, note: 'P6 core + MMX on a slot cartridge.' });
  V({ id: 'athlon', name: 'AMD Athlon', maker: 'AMD', date: '1999-06-23', to: 2005, bits: 32, kHz: 650000, avgCycles: 0.6, regs: 8, arith: 5, transistors: 22000000, feature: 0.25, price: 849, appeal: 1.3, note: 'First to 1 GHz (March 2000).' });
  V({ id: 'p4', name: 'Intel Pentium 4', maker: 'Intel', date: '2000-11-20', to: 2008, bits: 32, kHz: 1500000, avgCycles: 1, regs: 8, arith: 6, transistors: 42000000, feature: 0.18, price: 819, appeal: 1.3, note: 'NetBurst: very deep pipeline, high clocks.' });
  V({ id: 'a64', name: 'AMD Athlon 64', maker: 'AMD', date: '2003-09-23', to: 2010, bits: 64, kHz: 2200000, avgCycles: 0.55, regs: 16, arith: 7, transistors: 105900000, feature: 0.13, price: 417, appeal: 1.3, note: 'AMD64: 64-bit x86.' });
  V({ id: 'c2d', name: 'Intel Core 2 Duo', maker: 'Intel', date: '2006-07-27', to: 2014, bits: 64, kHz: 2400000, avgCycles: 0.3, regs: 16, arith: 9, transistors: 291000000, feature: 0.065, price: 316, appeal: 1.4, note: 'Two efficient cores; ended the clock race.' });

  // market growth after 1980 (SIM), slowing after 2000
  SE.MARKET.grow = [[1971, 0.75], [1975, 0.55], [1980, 0.30], [1990, 0.2], [2000, 0.08]];
})(window.SE);

/* ---------------------------------------------------------------- 2007-2020: GPU computing, phone SoCs, AI accelerators */
(function (SE) {
  const R = (o) => SE.RESEARCH.push(o);
  R({ id: 'gpgpu', name: 'GPU computing (programmable shaders)', cat: 'Software', cost: 200000000, rp: 200000, days: 240, eng: 12, p: 0.6, year: 2007, req: ['gpu3d', 'multicore'],
    principle: 'Let programmers run ordinary maths on the thousands of small GPU cores. NVIDIA CUDA (2007) turned graphics cards into supercomputers.',
    gain: 'GPU products sell to science and AI too: demand +10%, software +1.', diff: 'Extreme', apps: 'Science, AI, video', lab: 'Compiler & GPU team', eff: { software: 1, demand: 0.1 } });
  R({ id: 'soc', name: 'Phone system-on-chip (SoC)', cat: 'Architecture', cost: 250000000, rp: 220000, days: 260, eng: 14, p: 0.55, year: 2007, req: ['multicore', 'nm65'],
    principle: 'Put the CPU cores, graphics, image processor, modem and memory controller on one low-power chip. The first iPhone (2007) used a Samsung ARM SoC.',
    gain: 'Unlocks the 📱 Phone processor product line.', diff: 'Extreme', apps: 'Smartphones, tablets', lab: 'Low-power SoC team', eff: { unlock: 'phone' } });
  R({ id: 'nm45', name: '45 nm high-k metal gate', cat: 'Process', cost: 400000000, rp: 300000, days: 260, eng: 14, p: 0.55, year: 2008, req: ['nm65'],
    principle: 'A new gate insulator (hafnium-based high-k) and metal gates stopped the leakage that was wasting power at 65 nm (Intel Penryn, late 2007).',
    gain: 'Features 45 nm, 1.1 V, clock ×1.15, defects −10%.', diff: 'Extreme', apps: 'All chips', lab: 'High-k deposition tools', eff: { featureUm: 0.045, voltage: 1.1, maxKHzMult: 1.15, defectMult: 0.9, transistorsMult: 1.6 } });
  R({ id: 'psu1000', name: '1000 W power delivery', cat: 'Circuit', cost: 20000000, rp: 20000, days: 80, eng: 3, p: 0.85, year: 2010, req: ['psu400'],
    principle: 'High-efficiency supplies (80 PLUS) and many-phase voltage regulators feed hungry CPUs and GPUs.',
    gain: 'Power supply 1000 W.', diff: 'Medium', apps: 'Gaming PCs, servers', lab: 'Power lab', eff: { psuW: 1000 } });
  R({ id: 'finfet', name: '22 nm FinFET (3D transistors)', cat: 'Process', cost: 800000000, rp: 500000, days: 300, eng: 16, p: 0.5, year: 2012, req: ['nm45'],
    principle: 'The transistor channel stands up as a thin fin with the gate wrapped around three sides: much better control, less leakage (Intel Ivy Bridge, 2012).',
    gain: 'Features 22 nm, 0.9 V, clock ×1.15, transistors ×2.', diff: 'Extreme', apps: 'All chips', lab: 'FinFET line', eff: { featureUm: 0.022, voltage: 0.9, maxKHzMult: 1.15, transistorsMult: 2, defectMult: 0.9 } });
  R({ id: 'liquid', name: 'Liquid cooling & vapour chambers', cat: 'Circuit', cost: 30000000, rp: 30000, days: 100, eng: 3, p: 0.85, year: 2013, req: ['heatpipe'],
    principle: 'Pumped water loops and flat vapour chambers move hundreds of watts away from a chip.',
    gain: 'Thermal resistance 0.4 → 0.2 °C/W.', diff: 'Medium', apps: 'High-end CPUs, GPUs, data centres', lab: 'Thermal lab', eff: { theta: 0.2 } });
  R({ id: 'tpu', name: 'AI accelerator (matrix engine / TPU)', cat: 'Architecture', cost: 1500000000, rp: 800000, days: 300, eng: 18, p: 0.5, year: 2016, req: ['gpgpu', 'finfet'],
    principle: 'Neural networks are mostly matrix multiplications. A systolic array of thousands of multiply-add units does them far more efficiently than a CPU. Google announced its TPU in 2016.',
    gain: 'Unlocks the 🧠 AI accelerator (TPU) product line.', diff: 'Extreme', apps: 'AI training and inference', lab: 'AI hardware team', eff: { unlock: 'tpu' } });
  R({ id: 'hbm', name: 'High-bandwidth memory (HBM) stacks', cat: 'Memory', cost: 800000000, rp: 500000, days: 260, eng: 12, p: 0.55, year: 2016, req: ['finfet'],
    principle: 'DRAM dies stacked on top of each other and placed beside the processor on a silicon interposer: terabytes per second of bandwidth (NVIDIA P100, 2016).',
    gain: 'Memory-heavy work much faster: about 25% faster, demand +10%.', diff: 'Extreme', apps: 'GPUs, AI chips', lab: '2.5D packaging', eff: { cpiMult: 0.8, demand: 0.1 } });
  R({ id: 'euv7', name: '7 nm EUV process', cat: 'Process', cost: 3000000000, rp: 1200000, days: 320, eng: 18, p: 0.5, year: 2019, req: ['finfet'],
    principle: 'Extreme-ultraviolet light (13.5 nm) prints the finest layers in one exposure. TSMC N7+ (2019) was the first EUV production process.',
    gain: 'Features 7 nm, 0.75 V, clock ×1.15, transistors ×3, defects −20%.', diff: 'Extreme', apps: 'All chips', lab: 'ASML EUV scanners', eff: { featureUm: 0.007, voltage: 0.75, maxKHzMult: 1.15, transistorsMult: 3, defectMult: 0.8 } });
  R({ id: 'chiplet', name: 'Chiplets & advanced packaging', cat: 'Process', cost: 1000000000, rp: 600000, days: 260, eng: 14, p: 0.6, year: 2019, req: ['euv7', 'hbm'],
    principle: 'Several small dies in one package instead of one giant die: better yield and mix-and-match (AMD Zen 2, 2019).',
    gain: 'Defects effectively −40% (small dies yield better), throughput +30%.', diff: 'Extreme', apps: 'Servers, desktops, AI', lab: 'Advanced packaging lab', eff: { defectMult: 0.6, cpiMult: 0.77 } });
  const V = (o) => SE.RIVAL_CPUS.push(Object.assign({ clocksPerCycle: 1, prov: 'REAL specs, EST price' }, o));
  V({ id: 'i7', name: 'Intel Core i7 (Nehalem)', maker: 'Intel', date: '2008-11-17', to: 2018, bits: 64, kHz: 2660000, avgCycles: 0.15, regs: 16, arith: 12, transistors: 731000000, feature: 0.045, price: 284, appeal: 1.4, note: 'Four cores, integrated memory controller.' });
  V({ id: 'ryzen', name: 'AMD Ryzen 7 1800X', maker: 'AMD', date: '2017-03-02', to: 2024, bits: 64, kHz: 3600000, avgCycles: 0.07, regs: 16, arith: 16, transistors: 4800000000, feature: 0.014, price: 499, appeal: 1.4, note: 'Zen: eight cores, AMD\'s comeback.' });
  V({ id: 'm1', name: 'Apple M1', maker: 'Apple', date: '2020-11-10', bits: 64, kHz: 3200000, avgCycles: 0.05, regs: 32, arith: 20, transistors: 16000000000, feature: 0.005, price: 300, appeal: 1.4, note: 'Arm SoC for Macs (5 nm).' });
  V({ id: 'r7950', name: 'AMD Ryzen 9 7950X', maker: 'AMD', date: '2022-09-27', bits: 64, kHz: 4500000, avgCycles: 0.03, regs: 32, arith: 24, transistors: 13100000000, feature: 0.005, price: 699, appeal: 1.4, note: '16 Zen 4 cores on chiplets.' });
})(window.SE);
