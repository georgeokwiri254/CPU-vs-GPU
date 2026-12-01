/* ============================================================================
 * SILICON EMPIRE - reference data (no simulation code here)
 * Provenance tags used everywhere in the game:
 *   REAL = historical fact / manufacturer figure
 *   EST  = estimate or rounded figure from history sources
 *   SYN  = invented for gameplay (fictional company, price, etc.)
 * ==========================================================================*/
window.SE = window.SE || {};

SE.START = { year: 1971, cash: 100000, engineers: 3 };

/* ---------------------------------------------------------------- eras */
SE.ERAS = [
  { id: 1, from: 1940, to: 1970, name: 'Electronic computing foundations', short: '1940s-60s', img: 'img/eniac.jpg',
    text: 'Vacuum tubes, the transistor (1947) and the integrated circuit (1958-59). Computers filled whole rooms.' },
  { id: 2, from: 1971, to: 1979, name: 'Microprocessor revolution', short: '1971-79', img: 'img/cpu4004.jpg',
    text: 'Intel 4004, 8008, 8080, Motorola 6800, MOS 6502, Zilog Z80 and Intel 8086. A whole CPU on one chip.' },
  { id: 3, from: 1980, to: 1989, name: 'Personal computer revolution', short: '1980s', img: 'img/ibmpc.jpg',
    text: 'IBM PC (1981, Intel 8088 at 4.77 MHz), 286, 386, the first graphics adapters and disk storage.' },
  { id: 4, from: 1990, to: 1999, name: 'Multimedia computing', short: '1990s', img: 'img/ic.jpg',
    text: '486, Pentium, AMD K-series, 3D graphics accelerators and the first chips marketed as "GPUs".' },
  { id: 5, from: 2000, to: 2009, name: 'Multicore & programmable graphics', short: '2000s', img: 'img/wafer.jpg',
    text: 'Athlon, Pentium 4, 64-bit computing, multicore CPUs, programmable shaders and early GPU computing (CUDA 2007).' },
  { id: 6, from: 2010, to: 2019, name: 'Mobile & high-performance computing', short: '2010s', img: 'img/vrm.jpg',
    text: 'Intel Core, AMD Ryzen, ARM phone chips, SSDs, deep-learning accelerators.' },
  { id: 7, from: 2020, to: 2026, name: 'AI & chiplets', short: '2020s', img: 'img/gpudie.jpg',
    text: 'Apple Silicon, chiplet CPUs, HBM memory, huge NVIDIA/AMD AI GPUs and AI data centres.' },
  { id: 8, from: 2027, to: 2060, name: 'Future computing (speculative)', short: 'Future', img: 'img/modernboard.jpg',
    text: 'SPECULATIVE: photonic links, advanced 3D stacking, new transistor materials, neuromorphic chips.' }
];

/* Prologue cards (optional intro chapter) */
SE.PROLOGUE = [
  { year: '1904-1940s', title: 'Vacuum tubes', img: 'img/tube.jpg',
    text: 'A vacuum tube is a glass bulb in which a hot filament releases electrons. A voltage on a metal grid lets the current through or blocks it: an electric switch with no moving parts. Tubes were fast for their time but hot, large and burned out often.' },
  { year: '1945', title: 'ENIAC', img: 'img/eniac.jpg',
    text: 'ENIAC (completed 1945, unveiled 1946) used about 17,500 vacuum tubes, weighed about 27 tonnes and drew roughly 150 kW. It did about 5,000 additions per second. It was programmed by re-plugging cables and setting switches.' },
  { year: '1947', title: 'The transistor', img: 'img/transistor.jpg',
    text: 'Bardeen, Brattain and Shockley at Bell Labs built the first transistor in 1947. It does the tube\'s job (switching and amplifying) using a solid crystal of semiconductor: tiny, cool, cheap and reliable.' },
  { year: '1958-59', title: 'The integrated circuit', img: 'img/ic.jpg',
    text: 'Jack Kilby (Texas Instruments, 1958) and Robert Noyce (Fairchild, 1959) put several transistors and their wiring on ONE piece of semiconductor. Noyce\'s planar silicon process is the ancestor of every chip made today.' },
  { year: '1971', title: 'The microprocessor', img: 'img/cpu4004.jpg',
    text: 'Intel\'s 4004 (announced 15 Nov 1971) put a whole 4-bit CPU - about 2,300 transistors - on one 12 mm² chip, made for the Busicom 141-PF calculator. This is where your company starts.' }
];

/* ---------------------------------------------------------------- glossary (hover tips) */
SE.GLOSSARY = {
  bit: 'Bit: a binary digit, 0 or 1. Inside a chip it is a voltage level (e.g. low = 0, high = 1).',
  nibble: 'Nibble: 4 bits. The Intel 4004 worked on one nibble at a time - just enough for one decimal digit (0-9).',
  byte: 'Byte: 8 bits. Can hold 256 different values (0-255).',
  transistor: 'Transistor: an electrically controlled switch. A voltage on its gate turns the current path on or off.',
  mos: 'MOS (Metal-Oxide-Semiconductor): the transistor type used in microprocessors. PMOS in 1971, NMOS from ~1974, CMOS later.',
  clock: 'Clock: a steady on/off signal. Every tick lets the circuits take one step. kHz = thousand ticks per second, MHz = million.',
  register: 'Register: a tiny, very fast storage box inside the CPU holding a number it is working on right now.',
  alu: 'ALU (Arithmetic Logic Unit): the circuit that adds, subtracts and compares numbers.',
  rom: 'ROM (Read-Only Memory): holds the program. Its contents are fixed when the chip is made and survive power-off.',
  ram: 'RAM (Random-Access Memory): holds working data. Fast to read and write, but forgets everything when power is off.',
  bus: 'Bus: a group of wires carrying data or addresses between chips. A 4-bit bus has 4 data wires.',
  cpi: 'CPI (cycles per instruction): how many clock ticks one instruction takes on average.',
  yield: 'Yield: the share of chips on a wafer that work. Yield = e^(-D x A): D = defects per cm², A = die area in cm².',
  wafer: 'Wafer: a thin disc of pure silicon on which many chips are made at once. 1971 wafers were about 2 inches (50 mm).',
  die: 'Die: one chip cut from the wafer, before it is put into its package.',
  rp: 'RP (Research Points): knowledge your engineers produce every day in the lab. Research costs RP and money.',
  feature: 'Feature size / process node: how small the lab can draw transistor parts. 1971: about 10 micrometres (10 µm).',
  power: 'Dynamic power P = a x C x V² x f: activity x capacitance x voltage squared x frequency. Faster clocks = more heat.',
  amdahl: 'Amdahl\'s law: if only part of a job can be sped up, the rest limits the total speed-up.',
  ips: 'IPS: instructions per second. 1 kIPS = 1,000 instructions per second.',
  mask: 'Mask set: the glass stencils used to print each layer of a chip. A new chip revision needs a new mask set.',
  dip: 'DIP (dual in-line package): a chip package with two rows of legs. The 4004 used a 16-pin DIP.'
};

/* ---------------------------------------------------------------- board components (1971 board)
 * Static teaching text. Live specs are computed by SE.specs(id) in engine.js. */
SE.COMPONENTS = {
  cpu: {
    name: 'CPU - Central Processing Unit', short: 'CPU', color: 'cyan', img: 'img/cpu4004.jpg', img2: 'img/die4004.jpg', img2cap: 'Intel 4004 chip layout (die), 1971 - each coloured line is a wire or transistor part',
    beginner: 'The CPU is the "brain" that follows the program. It fetches one instruction at a time from ROM, works out what it means, and does it: add two numbers, move a number, compare, or jump to another part of the program. In 1971 the whole CPU fitted on one small chip for the first time.',
    advanced: 'A 4-bit PMOS silicon-gate design. A 12-bit program counter addresses up to 4 KB of ROM. The datapath is a 4-bit accumulator and ALU plus a file of 4-bit index registers. Each instruction cycle is 8 clock periods: 3 to send the address over the 4-bit bus, 2 to fetch the instruction (in two nibbles), 3 to execute.',
    principle: 'Thousands of MOS transistors act as voltage-controlled switches. Groups of switches form logic gates (AND, OR, NOT); gates form adders, registers and the decoder. A "1" and "0" are two voltage levels - the transistors only ever switch between them.',
    inputs: ['Instruction nibbles from ROM via the 4-bit data bus', 'Two-phase clock (φ1, φ2)', 'RESET and TEST pins', 'Power: 15 V across VSS-VDD'],
    process: ['FETCH: send program counter address (3 nibbles) on the bus', 'Receive the 8-bit instruction as two nibbles', 'DECODE: the control unit works out which circuits to switch on', 'EXECUTE: the ALU adds / compares; the result goes to the accumulator or a register', 'Program counter + 1 (or jump)'],
    outputs: ['Addresses and data on the 4-bit bus', 'SYNC signal marking each instruction cycle', 'CM-ROM / CM-RAM chip-select lines'],
    limits: ['Only 4 bits at a time: an 8-digit number needs 8 passes', 'Slow clock (well under 1 MHz)', 'Small subroutine stack (3 levels on the 4004)', 'No interrupts'],
    research: ['reliab', 'arith', 'regs', 'clock', 'yield', 'bits8', 'stack', 'nmos', 'pgate'],
    upgrade: 'Completed CPU research becomes a new chip revision. Install it with "Tape-out new revision" (new mask set).'
  },
  rom: {
    name: 'ROM - program memory', short: 'ROM', color: 'magenta', img: 'img/ram4002.jpg', imgcap: 'A real 1971 MCS-4 memory chip on the Busicom board (16-pin plastic DIP)',
    beginner: 'The ROM holds the program - the list of instructions the CPU follows. It is written once, when the chip is made, and it never forgets, even with the power off. More ROM = a bigger program = more features your customers can sell.',
    advanced: 'Mask-programmed ROM (like the Intel 4001: 256 x 8 bits plus a 4-bit I/O port). The program is fixed by the metal mask during manufacture. Up to 16 ROMs on one MCS-4 system = 4 KB.',
    principle: 'Each bit is a transistor that is either connected (1) or left out (0) by the factory mask. Reading a byte: the address selects one row; the column wires then show which transistors exist.',
    inputs: ['12-bit address, sent as three nibbles on the bus', 'CM-ROM select line', 'Clock + SYNC'],
    process: ['Latch the 3 address nibbles', 'Row decoder selects one row of 8 cells', 'Sense the 8 cells', 'Send the byte back as two nibbles'],
    outputs: ['8-bit instruction (two nibbles) to the CPU', '4-bit I/O port (keyboard / printer lines)'],
    limits: ['Cannot be changed after manufacture - a bug means a new mask', 'Only 256 bytes per chip in 1971'],
    research: ['memcap', 'yield'], upgrade: 'Add ROM chips into empty sockets (up to the board limit).'
  },
  ram: {
    name: 'RAM - data memory', short: 'RAM', color: 'magenta', img: 'img/ram4002.jpg', imgcap: 'Real P4002 RAM chip (320 bits) on the Busicom calculator board, 1971',
    beginner: 'RAM is the scratch pad. The CPU keeps the numbers it is working on here - for a calculator, the digits you typed and the running total. RAM forgets everything when power goes off.',
    advanced: 'Like the Intel 4002: 320 bits organised as 4 registers x (16 main + 4 status) nibbles, plus a 4-bit output port. Dynamic storage, refreshed internally.',
    principle: 'Each bit is stored as a tiny electric charge on a capacitor inside the chip (dynamic RAM). Charge leaks away, so the chip keeps re-reading and re-writing (refreshing) every cell.',
    inputs: ['Register / character address from the CPU', 'CM-RAM select', 'Data nibble to write'],
    process: ['Select the RAM chip, register and character', 'Read: sense the stored charge -> nibble', 'Write: charge or discharge the cells', 'Refresh cells in the background'],
    outputs: ['Data nibble to the CPU', '4-bit output port'],
    limits: ['Only 80 nibbles (40 bytes) per chip', 'Volatile: data lost at power-off', 'Needs refresh time'],
    research: ['memcap'], upgrade: 'Add RAM chips into empty sockets.'
  },
  clock: {
    name: 'Clock oscillator & clock generator', short: 'Clock', color: 'cyan', img: 'img/crystal.jpg', imgcap: 'Quartz crystal oscillator in a metal can',
    beginner: 'The clock is the heartbeat. A quartz crystal vibrates at a very exact rate; the clock circuit turns that into a steady stream of on/off pulses. Each pulse lets every circuit in the computer take one step forward.',
    advanced: 'The 4004 needs a two-phase, non-overlapping clock (φ1, φ2) - two signals that are never high at the same time, so one half of each circuit can settle while the other works. Maximum 740 kHz on the 4004.',
    principle: 'Quartz is piezoelectric: squeeze it and it makes a voltage, apply a voltage and it bends. Cut to a precise size, it resonates at one exact frequency, which an amplifier keeps going.',
    inputs: ['Power', 'Crystal resonance'],
    process: ['Amplifier sustains the crystal vibration', 'Divider / shaper makes clean square waves', 'Phase splitter makes φ1 and φ2'],
    outputs: ['φ1 and φ2 clock phases to the CPU, ROM and RAM'],
    limits: ['A faster clock needs faster transistors, more power and makes more heat', 'If the clock is faster than the slowest circuit, the chip gives wrong answers'],
    research: ['clock', 'clkgen'], upgrade: 'Install a faster crystal once the CPU is rated for it.'
  },
  psu: {
    name: 'Power supply & regulation', short: 'Power', color: 'gold', img: 'img/transformer.jpg', imgcap: 'Mains transformer of the 1960s - the first stage of a linear power supply',
    beginner: 'Chips need a steady, exact voltage. The power supply turns wall electricity into the low, clean DC voltage the chips need. If it sags or is noisy, the computer makes mistakes or crashes.',
    advanced: 'Linear supply: transformer -> rectifier diodes -> filter capacitors -> regulator. PMOS logic like the 4004 needs 15 V between its VSS and VDD rails (±5%). Big electrolytic capacitors smooth the ripple.',
    principle: 'A transformer lowers the AC voltage. Diodes only let current one way (rectify). Capacitors store charge and fill the gaps between pulses. A regulator transistor burns off the extra voltage to hold the output steady.',
    inputs: ['Mains AC (110-240 V)'], process: ['Step-down transformer', 'Rectifier', 'Filter capacitors', 'Regulator'], outputs: ['Steady DC rails to every chip'],
    limits: ['Linear regulators waste energy as heat', 'Total chip power must stay under the supply rating'],
    research: ['reliab'], upgrade: 'Buy a regulated supply with more headroom (needed for faster clocks).'
  },
  io: {
    name: 'Input / output - shift registers & ports', short: 'I/O', color: 'acid', img: 'img/busicom.jpg', imgcap: 'Busicom 141-PF calculator (1971) - the product the 4004 was designed for',
    beginner: 'A computer is useless if it can\'t talk to the world. I/O chips read the keyboard and drive the printer or display. With only a few spare pins, chips like the 4003 shift register send bits out one after another to drive many lines.',
    advanced: 'A 10-bit serial-in / parallel-out shift register (like the 4003) expands the 4-bit ports: data clocks in one bit at a time and appears on 10 outputs at once, enough to scan a keyboard matrix or fire printer hammers.',
    principle: 'A shift register is a chain of flip-flops (1-bit memories). On each clock pulse, every bit moves one place along the chain.',
    inputs: ['Serial data bit', 'Shift clock', 'Enable'], process: ['Shift the chain one place per pulse', 'Latch outputs when enabled'], outputs: ['10 parallel lines to keyboard / printer / display drivers'],
    limits: ['Serial loading is slow', 'Each device needs its own driver circuits'],
    research: ['software'], upgrade: 'Add more I/O chips so the product can drive more devices (printers, terminals).'
  },
  drivers: {
    name: 'Discrete driver transistors', short: 'Drivers', color: 'acid', img: 'img/transistor.jpg', imgcap: 'Discrete transistors of the era',
    beginner: 'Chips are too weak to move a printer hammer or light a lamp. Rows of separate (discrete) transistors act as amplifiers: a tiny chip signal switches a much bigger current.',
    advanced: 'Bipolar transistors with base resistors, used as saturated switches. On the real Busicom board they drive the printer solenoids and the keyboard scan lines.',
    principle: 'A small current into the base lets a much larger current flow from collector to emitter: current amplification.',
    inputs: ['Logic-level signals from I/O chips'], process: ['Amplify current'], outputs: ['High-current lines to printer / display'],
    limits: ['Every line needs its own transistor and resistors - lots of board space'],
    research: [], upgrade: 'Not upgradeable in Phase 1.'
  },
  bus: {
    name: 'PCB traces & the 4-bit bus', short: 'Bus', color: 'cyan', img: 'img/pcbgreen.jpg', imgcap: 'Copper traces on a printed circuit board',
    beginner: 'The thin metal lines on the board are wires printed in copper. A group of them that carries one number is called a bus. In 1971 the 4004 shared just 4 data wires for both addresses and data, to keep its package to 16 pins.',
    advanced: 'Multiplexed 4-bit bus: in each 8-clock instruction cycle the same 4 lines carry 3 address nibbles, then 2 instruction nibbles, then data. Fewer pins = cheaper package, but slower.',
    principle: 'Each trace is a conductor. Changing the voltage at one end changes it at every chip connected to it a few nanoseconds later.',
    inputs: ['Signals from whichever chip is "talking"'], process: ['Carry voltage to all connected chips'], outputs: ['Signals at every listening chip'],
    limits: ['Only one chip may drive the bus at a time', 'Narrow bus = many transfers per number'],
    research: ['bits8'], upgrade: 'A wider bus comes with an 8-bit CPU design.'
  },
  edge: {
    name: 'Edge connector', short: 'Edge', color: 'gold', img: 'img/busicomboard.jpg', imgcap: 'Real 1971 Busicom board: the gold fingers at the bottom are the edge connector',
    beginner: 'The row of gold "fingers" plugs into a socket in the machine. It carries power in and signals out to the keyboard, printer and display.',
    advanced: 'Gold-plated contacts resist corrosion. Each finger is one signal or power line; the board is a plug-in card.',
    principle: 'Spring contacts in the socket press on the plated fingers to make a removable electrical connection.',
    inputs: ['Power', 'Keyboard lines'], process: ['Pass-through'], outputs: ['Printer / display lines'],
    limits: ['Contacts wear with repeated plugging'], research: [], upgrade: 'Not upgradeable in Phase 1.'
  },
  caps: {
    name: 'Capacitors (decoupling & filter)', short: 'Caps', color: 'gold', img: 'img/pcbgreen.jpg', imgcap: 'Board-level components',
    beginner: 'Capacitors are tiny rechargeable reservoirs of charge. Placed next to chips, they supply quick bursts of current when transistors switch, so the voltage does not dip.',
    advanced: 'Electrolytic capacitors (microfarads) filter low-frequency ripple; small ceramic ones (hundreds of picofarads) decouple fast switching noise.',
    principle: 'Two conductors separated by an insulator store energy in an electric field: Q = C x V.',
    inputs: ['Supply rail'], process: ['Store and release charge'], outputs: ['Smoother supply voltage'],
    limits: ['Electrolytics dry out and age'], research: ['reliab'], upgrade: 'Improved by the transistor reliability research.'
  }
};

/* ---------------------------------------------------------------- locked technologies (separate panel) */
SE.LOCKED_TECH = [
  { name: '8-inch floppy disk drive', year: 1971, note: 'IBM introduced the read-only 8-inch floppy in 1971 to load microcode; writable drives followed in 1973. Not part of a calculator board.' },
  { name: 'Expansion slot bus (S-100)', year: 1975, note: 'The Altair 8800 (1975) introduced the S-100 bus - plug-in cards for memory and I/O.' },
  { name: 'Home-computer graphics', year: 1977, note: '1977: Apple II colour graphics. Video was generated by ordinary logic chips, not a GPU.' },
  { name: 'ISA expansion slots & graphics adapter', year: 1981, note: 'IBM PC (1981): MDA and CGA display cards in ISA slots.' },
  { name: 'Hard disk drive in PCs', year: 1983, note: 'IBM PC/XT (1983) shipped with a 10 MB hard disk.' },
  { name: '3D graphics accelerator', year: 1996, note: '3dfx Voodoo Graphics (1996) - dedicated 3D hardware on an add-in card.' },
  { name: 'GPU (single-chip T&L)', year: 1999, note: 'NVIDIA GeForce 256 (1999) was marketed as the first "GPU": transform, lighting and rendering on one chip.' },
  { name: 'PCI Express x16 slot', year: 2004, note: 'PCIe replaced AGP for graphics cards around 2004.' },
  { name: 'Multicore CPU', year: 2005, note: '2005: AMD Athlon 64 X2 and Intel Pentium D brought two cores to desktops.' },
  { name: 'GPU computing (CUDA)', year: 2007, note: 'NVIDIA CUDA (2007) let programmers run general maths on the GPU.' },
  { name: 'NVMe SSD', year: 2013, note: 'NVMe SSDs on PCIe arrived in consumer PCs around 2013-2015.' },
  { name: 'DDR5 RAM', year: 2021, note: 'DDR5 desktop memory launched with Intel Alder Lake (late 2021).' },
  { name: 'HBM AI accelerator', year: 2016, note: 'High-Bandwidth Memory stacked next to the GPU (NVIDIA P100, 2016) - now the heart of AI chips.' },
  { name: 'Photonic interconnects', year: 2035, note: 'SPECULATIVE: light instead of copper between chips.' }
];

/* ---------------------------------------------------------------- research projects
 * cost $, rp, days, eng = engineers needed, p = base success probability.
 * year = historical availability (historical mode), req = prerequisite projects.
 * eff = what the finished research unlocks (applied by engine.applyEffect). */
SE.RESEARCH = [
  { id: 'reliab', name: 'Improved transistor reliability', cat: 'Process', cost: 5000, rp: 50, days: 30, eng: 1, p: 0.85, year: 1971, req: [],
    principle: 'Sodium and other impurities drift through the thin gate oxide and slowly shift a MOS transistor\'s switching voltage. Cleaner furnaces, phosphorus-glass "gettering" layers and better passivation trap them.',
    gain: 'Chip reliability +8 points; fewer field failures; customers trust you more.', diff: 'Low', apps: 'Every chip you sell', lab: 'Diffusion furnace, burn-in ovens',
    eff: { reliability: 0.08, defectD: -0.4 } },
  { id: 'arith', name: 'Binary arithmetic circuits', cat: 'Logic', cost: 8000, rp: 80, days: 40, eng: 1, p: 0.8, year: 1971, req: [],
    principle: 'A full adder adds two bits plus a carry. Chaining 4 of them makes a 4-bit adder. A decimal-adjust step (add 6 when a nibble goes past 9) lets the same circuit do calculator (BCD) maths.',
    gain: 'Arithmetic needs fewer instructions: arithmetic speed +25%.', diff: 'Low', apps: 'Calculators, cash registers', lab: 'Logic test bench',
    eff: { arith: 0.25, transistors: 150 } },
  { id: 'regs', name: 'CPU register improvements', cat: 'Architecture', cost: 12000, rp: 120, days: 45, eng: 2, p: 0.8, year: 1971, req: [],
    principle: 'Registers are the CPU\'s own tiny memory. With more of them, numbers stay inside the chip instead of going out to slow RAM and back.',
    gain: 'Registers 8 -> 16; fewer memory trips: overall speed +12%.', diff: 'Medium', apps: 'All programs', lab: 'Logic test bench',
    eff: { regs: 16, avgCycles: -0.12, transistors: 250 } },
  { id: 'clock', name: 'Clock frequency improvements', cat: 'Circuit', cost: 15000, rp: 150, days: 50, eng: 2, p: 0.75, year: 1971, req: [],
    principle: 'Silicon-gate MOS has smaller gate capacitance, so each transistor switches faster. Shorter critical paths let the clock tick faster - but power rises with frequency (P = a·C·V²·f).',
    gain: 'Rated clock 500 -> 740 kHz (+48% speed). Power and heat rise too.', diff: 'Medium', apps: 'Faster calculators and terminals', lab: 'Oscilloscope, timing analyser',
    eff: { maxKHz: 740 } },
  { id: 'memcap', name: 'Increased memory capacity', cat: 'Memory', cost: 20000, rp: 200, days: 60, eng: 2, p: 0.75, year: 1971, req: [],
    principle: 'Smaller memory cells and a wider address decoder let one system reach more ROM and RAM chips (the MCS-4 family could address up to 16 ROMs and 16 RAMs).',
    gain: 'Board sockets: ROM 4 -> 8, RAM 2 -> 4. Bigger programs = more product features.', diff: 'Medium', apps: 'Programmable calculators, terminals', lab: 'Memory tester',
    eff: { romMax: 8, ramMax: 4 } },
  { id: 'yield', name: 'Manufacturing yield', cat: 'Process', cost: 25000, rp: 250, days: 60, eng: 2, p: 0.75, year: 1971, req: ['reliab'],
    principle: 'Yield = e^(-D·A). Fewer dust particles and crystal defects per cm² (D) means more working dies per wafer - each one is almost pure profit.',
    gain: 'Defect density -35%: more good chips per wafer, lower unit cost.', diff: 'Medium', apps: 'Cost of every chip', lab: 'Cleaner room, wafer inspection microscope',
    eff: { defectMult: 0.65 } },
  { id: 'software', name: 'Cross-assembler & development kit', cat: 'Software', cost: 10000, rp: 90, days: 40, eng: 1, p: 0.85, year: 1971, req: [],
    principle: 'Writing raw machine code (binary) is slow and error-prone. An assembler turns readable words like ADD R2 into binary. Intel offered a 4004 cross-assembler that ran on time-sharing computers.',
    gain: 'Software support +1: customers build products faster (demand +15%).', diff: 'Low', apps: 'Every customer', lab: 'Time-sharing terminal (Teletype ASR-33)',
    eff: { software: 1 } },
  { id: 'clkgen', name: 'Integrated clock generator chip', cat: 'Circuit', cost: 9000, rp: 100, days: 35, eng: 1, p: 0.8, year: 1972, req: ['clock'],
    principle: 'Put the two-phase clock circuitry into one chip (Intel later offered the 4201) instead of a handful of discrete parts.',
    gain: 'Board cheaper and more reliable: reliability +3, unit cost -$2.', diff: 'Low', apps: 'All boards', lab: 'Logic test bench',
    eff: { reliability: 0.03, boardCost: -2 } },
  { id: 'bits8', name: '8-bit data path', cat: 'Architecture', cost: 40000, rp: 400, days: 90, eng: 3, p: 0.65, year: 1972, req: ['arith', 'regs'],
    principle: 'Double the width of the ALU, registers and bus. A number like 200 now fits in one step instead of two. The Intel 8008 (April 1972) was the first 8-bit microprocessor.',
    gain: '4-bit -> 8-bit: about 2x work per instruction; opens terminal and home-computer markets.', diff: 'High', apps: 'Terminals, controllers, later home computers', lab: 'Bigger design team',
    eff: { bits: 8, transistors: 1300, avgCycles: 0.3 } },
  { id: 'stack', name: 'Interrupts & deeper stack', cat: 'Architecture', cost: 18000, rp: 180, days: 50, eng: 2, p: 0.75, year: 1972, req: ['regs'],
    principle: 'An interrupt lets a device (like a key press) pause the program, run a small handler, and return. A deeper stack remembers more return addresses.',
    gain: 'Responsive I/O: demand +10%, stack 3 -> 7 levels.', diff: 'Medium', apps: 'Terminals, industrial control', lab: 'Logic test bench',
    eff: { stack: 7, demand: 0.10, transistors: 300 } },
  { id: 'pgate', name: '8 µm silicon-gate process', cat: 'Process', cost: 30000, rp: 300, days: 80, eng: 3, p: 0.7, year: 1972, req: ['yield'],
    principle: 'Draw every transistor smaller (10 µm -> 8 µm features). Area shrinks with the square: about 36% less silicon per chip, and shorter wires switch faster.',
    gain: 'Die area -36%, clock rating +15%, more chips per wafer.', diff: 'High', apps: 'All chips', lab: 'Better projection aligner',
    eff: { featureUm: 8, maxKHzMult: 1.15 } },
  { id: 'nmos', name: 'NMOS logic', cat: 'Process', cost: 60000, rp: 600, days: 120, eng: 4, p: 0.6, year: 1974, req: ['pgate', 'bits8'],
    principle: 'In NMOS transistors the charge carriers are electrons, which move about 2-3x faster than the "holes" used in PMOS. The Intel 8080 (1974, 2 MHz) was NMOS.',
    gain: 'Clock rating about 2.7x; lower voltage; 6 µm features.', diff: 'Very high', apps: 'Home computers, terminals', lab: 'Ion implanter',
    eff: { maxKHzMult: 2.7, featureUm: 6, voltage: 12, clocksPerCycle: -4 } }
];

/* ---------------------------------------------------------------- board upgrades you can buy/install */
SE.UPGRADES = {
  rom: { name: 'Add ROM chip', cost: 180, note: '256 bytes of program each (EST price incl. mask programming)' },
  ram: { name: 'Add RAM chip', cost: 150, note: '40 bytes (80 nibbles) of data each' },
  io: { name: 'Add I/O shift register', cost: 90, note: '10 more output lines (printer / display)' },
  psu: { name: 'Regulated power supply', cost: 1500, note: 'Rating 3 W -> 8 W, cleaner rails: reliability +4' },
  crystal: { name: 'Faster crystal', cost: 400, note: 'Run at the CPU\'s rated maximum clock' },
  tapeout: { name: 'Tape-out new CPU revision', cost: 6000, note: 'New mask set (EST). Puts all finished CPU research into silicon.' },
  hire: { name: 'Hire engineer', cost: 2000, note: 'Hiring fee; salary $1,250 / month (EST 1971 US engineer ~$15k/yr)' },
  lab: { name: 'Upgrade laboratory', note: 'More research slots and RP per engineer' },
  fab: { name: 'Add pilot-line capacity', cost: 40000, note: '+200 wafers / month' }
};
SE.LAB_LEVELS = [
  { lvl: 1, name: 'Garage electronics lab', slots: 1, rpMult: 1.0, rent: 800 },
  { lvl: 2, name: 'Engineering laboratory', slots: 2, rpMult: 1.3, rent: 1800, cost: 30000 },
  { lvl: 3, name: 'Research centre', slots: 3, rpMult: 1.7, rent: 4000, cost: 90000 }
];

/* ---------------------------------------------------------------- rival processors (for benchmark & market)
 * Specs REAL where known; price EST. Model inputs: clocksPerCycle x avgCycles = average clocks per instruction. */
SE.RIVAL_CPUS = [
  { id: 'ttl', name: 'Custom TTL logic board', maker: 'Various', from: 1965, to: 1976, bits: 4, kHz: 300, clocksPerCycle: 8, avgCycles: 1.6, regs: 8, arith: 0.9, transistors: 0, price: 90, appeal: 0.8, prov: 'SYN', note: 'Before microprocessors, calculators used many fixed-function chips.' },
  { id: 'i4004', name: 'Intel 4004', maker: 'Intel', date: '1971-11-15', bits: 4, kHz: 740, clocksPerCycle: 8, avgCycles: 1.15, regs: 16, arith: 1.0, transistors: 2300, feature: 10, price: 60, appeal: 1.1, prov: 'REAL specs, EST price', note: 'First commercial single-chip microprocessor. 10 µm PMOS, 2,300 transistors, 46 instructions.' },
  { id: 'i8008', name: 'Intel 8008', maker: 'Intel', date: '1972-04-01', bits: 8, kHz: 500, clocksPerCycle: 2, avgCycles: 9, regs: 7, arith: 1.0, transistors: 3500, feature: 10, price: 120, appeal: 1.1, prov: 'REAL specs, EST price', note: 'First 8-bit microprocessor. Originally for the Datapoint 2200 terminal.' },
  { id: 'tms1000', name: 'TI TMS1000', maker: 'Texas Instruments', date: '1974-06-01', bits: 4, kHz: 400, clocksPerCycle: 6, avgCycles: 1, regs: 4, arith: 0.8, transistors: 8000, feature: 8, price: 4, appeal: 0.7, prov: 'REAL specs, EST price', note: 'Early microcontroller: CPU, ROM and RAM on one chip, very cheap in volume.' },
  { id: 'i8080', name: 'Intel 8080', maker: 'Intel', date: '1974-04-01', bits: 8, kHz: 2000, clocksPerCycle: 1, avgCycles: 7, regs: 7, arith: 1.1, transistors: 6000, feature: 6, price: 360, appeal: 1.2, prov: 'REAL (launch price $360)', note: '6 µm NMOS. Powered the Altair 8800 (1975).' },
  { id: 'm6800', name: 'Motorola 6800', maker: 'Motorola', date: '1974-08-01', bits: 8, kHz: 1000, clocksPerCycle: 1, avgCycles: 4, regs: 3, arith: 1.0, transistors: 4100, feature: 6, price: 295, appeal: 1.1, prov: 'REAL specs, EST price', note: 'Single +5 V supply - simpler boards.' },
  { id: 'm6502', name: 'MOS 6502', maker: 'MOS Technology', date: '1975-09-01', bits: 8, kHz: 1000, clocksPerCycle: 1, avgCycles: 3.5, regs: 3, arith: 1.0, transistors: 3510, feature: 8, price: 25, appeal: 1.2, prov: 'REAL (launch price $25)', note: 'Cheap and fast: Apple II, Commodore PET, Atari, later the NES.' },
  { id: 'z80', name: 'Zilog Z80', maker: 'Zilog', date: '1976-07-01', bits: 8, kHz: 2500, clocksPerCycle: 1, avgCycles: 5.5, regs: 14, arith: 1.1, transistors: 8500, feature: 4, price: 60, appeal: 1.2, prov: 'REAL specs, EST price', note: 'Ran CP/M and the TRS-80, ZX Spectrum and MSX computers.' },
  { id: 'i8086', name: 'Intel 8086', maker: 'Intel', date: '1978-06-08', bits: 16, kHz: 5000, clocksPerCycle: 1, avgCycles: 8, regs: 8, arith: 1.3, transistors: 29000, feature: 3, price: 86, appeal: 1.3, prov: 'REAL specs, EST price', note: 'Start of the x86 family still used in PCs today.' },
  { id: 'm68000', name: 'Motorola 68000', maker: 'Motorola', date: '1979-09-01', bits: 16, kHz: 8000, clocksPerCycle: 1, avgCycles: 8, regs: 16, arith: 1.4, transistors: 68000, feature: 3.5, price: 125, appeal: 1.3, prov: 'REAL specs, EST price', note: '32-bit registers. Later in Macintosh, Amiga and Atari ST.' }
];

/* ---------------------------------------------------------------- companies (industry list + stock market)
 * role: designer | IDM (designs and makes) | foundry | IP licensor | equipment | memory | EDA | systems
 * founded REAL; ipo = when the shares start trading in the game (REAL dates); delist = leaves the market.
 * px = starting SIM price (fictional gameplay price). */
SE.COMPANIES = [
  { id: 'IBM', name: 'IBM', tk: 'IBM', role: 'Systems / IDM', country: 'USA', founded: 1911, ipo: 1916, px: 70, vol: 0.22, grow: 0.07, cpu: 1, note: 'Mainframes; the IBM PC (1981) set the PC standard. Still designs POWER and z mainframe CPUs.' },
  { id: 'TXN', name: 'Texas Instruments', tk: 'TXN', role: 'IDM', country: 'USA', founded: 1930, ipo: 1953, px: 45, vol: 0.30, grow: 0.08, cpu: 1, note: 'Jack Kilby built the first integrated circuit here in 1958. Calculator and microcontroller chips.' },
  { id: 'MOT', name: 'Motorola', tk: 'MOT', role: 'IDM', country: 'USA', founded: 1928, ipo: 1943, delist: 2011, px: 38, vol: 0.30, grow: 0.07, cpu: 1, note: '6800 (1974) and 68000 (1979) CPUs. Chip unit spun off as Freescale (2004).' },
  { id: 'FCI', name: 'Fairchild Camera & Instrument', tk: 'FCI', role: 'IDM', country: 'USA', founded: 1957, ipo: 1960, delist: 1979, px: 30, vol: 0.40, grow: 0.04, note: 'Fairchild Semiconductor invented the planar process. Its alumni founded Intel and AMD. Bought by Schlumberger in 1979.' },
  { id: 'NSM', name: 'National Semiconductor', tk: 'NSM', role: 'IDM', country: 'USA', founded: 1959, ipo: 1968, delist: 2011, px: 22, vol: 0.40, grow: 0.06, note: 'Analog and logic chips. Acquired by Texas Instruments in 2011.' },
  { id: 'INTC', name: 'Intel', tk: 'INTC', role: 'IDM (designs + fabs)', country: 'USA', founded: 1968, ipo: '1971-10-13', px: 23.5, vol: 0.38, grow: 0.16, cpu: 1, gpu: 1, note: 'IPO 13 Oct 1971 at $23.50 (REAL). 4004, 8086, x86 Core. Runs Intel Foundry.' },
  { id: 'AMD', name: 'AMD', tk: 'AMD', role: 'Designer (fabless since 2009)', country: 'USA', founded: 1969, ipo: '1972-09-27', px: 15, vol: 0.50, grow: 0.15, cpu: 1, gpu: 1, note: 'Ryzen & EPYC CPUs, Radeon & Instinct GPUs (bought ATI in 2006). Chips made by TSMC.' },
  { id: 'AMAT', name: 'Applied Materials', tk: 'AMAT', role: 'Equipment', country: 'USA', founded: 1967, ipo: '1972-10-01', px: 12, vol: 0.45, grow: 0.14, note: 'Deposition, etch and inspection machines used in every fab.' },
  { id: 'SSNLF', name: 'Samsung Electronics', tk: '005930', role: 'IDM + Memory + Foundry', country: 'South Korea', founded: 1969, ipo: '1975-06-11', px: 10, vol: 0.40, grow: 0.17, cpu: 1, note: 'World\'s biggest memory maker; Exynos CPUs; Samsung Foundry.' },
  { id: 'AAPL', name: 'Apple', tk: 'AAPL', role: 'Systems + chip designer', country: 'USA', founded: 1976, ipo: '1980-12-12', px: 22, vol: 0.45, grow: 0.15, cpu: 1, gpu: 1, note: 'Apple II (1977, MOS 6502). Since 2020 designs its own M-series chips (made by TSMC).' },
  { id: 'KLAC', name: 'KLA', tk: 'KLAC', role: 'Equipment (inspection)', country: 'USA', founded: 1975, ipo: '1980-10-08', px: 14, vol: 0.40, grow: 0.13, note: 'Wafer inspection and metrology: finds defects so yield goes up.' },
  { id: 'TEL', name: 'Tokyo Electron', tk: '8035', role: 'Equipment', country: 'Japan', founded: 1963, ipo: '1980-01-01', px: 18, vol: 0.40, grow: 0.12, note: 'Coaters, developers, etch and deposition machines.' },
  { id: 'MU', name: 'Micron', tk: 'MU', role: 'Memory', country: 'USA', founded: 1978, ipo: '1984-06-01', px: 20, vol: 0.55, grow: 0.12, note: 'DRAM, NAND flash and HBM for AI GPUs.' },
  { id: 'LRCX', name: 'Lam Research', tk: 'LRCX', role: 'Equipment (etch)', country: 'USA', founded: 1980, ipo: '1984-05-01', px: 12, vol: 0.50, grow: 0.13, note: 'Plasma etch and deposition tools.' },
  { id: 'DELL', name: 'Dell', tk: 'DELL', role: 'Systems', country: 'USA', founded: 1984, ipo: '1988-06-22', px: 8.5, vol: 0.45, grow: 0.12, note: 'PCs and servers built from Intel/AMD/NVIDIA chips.' },
  { id: 'CDNS', name: 'Cadence Design Systems', tk: 'CDNS', role: 'EDA software', country: 'USA', founded: 1988, ipo: '1988-06-01', px: 10, vol: 0.40, grow: 0.12, note: 'Chip design software (layout, verification, simulation).' },
  { id: 'QCOM', name: 'Qualcomm', tk: 'QCOM', role: 'Designer (fabless)', country: 'USA', founded: 1985, ipo: '1991-12-13', px: 16, vol: 0.45, grow: 0.15, cpu: 1, gpu: 1, note: 'Snapdragon phone and PC chips with Adreno GPUs.' },
  { id: 'SNPS', name: 'Synopsys', tk: 'SNPS', role: 'EDA software', country: 'USA', founded: 1986, ipo: '1992-02-01', px: 14, vol: 0.38, grow: 0.13, note: 'Logic synthesis (Design Compiler) and chip IP.' },
  { id: 'ASML', name: 'ASML', tk: 'ASML', role: 'Equipment (lithography)', country: 'Netherlands', founded: 1984, ipo: '1995-03-15', px: 18, vol: 0.45, grow: 0.17, note: 'The only maker of EUV lithography machines.' },
  { id: 'TSM', name: 'TSMC', tk: 'TSM', role: 'Foundry', country: 'Taiwan', founded: 1987, ipo: '1997-10-08', px: 18, vol: 0.40, grow: 0.17, note: 'World\'s biggest contract chipmaker: builds chips for Apple, NVIDIA, AMD, Qualcomm.' },
  { id: 'ARM', name: 'Arm', tk: 'ARM', role: 'IP licensor', country: 'UK', founded: 1990, ipo: '1998-04-17', delist: 2016, relist: '2023-09-14', px: 12, vol: 0.45, grow: 0.15, cpu: 1, gpu: 1, note: 'Licenses CPU designs used in almost every phone. Taken private by SoftBank 2016, re-listed 2023.' },
  { id: 'NVDA', name: 'NVIDIA', tk: 'NVDA', role: 'Designer (fabless)', country: 'USA', founded: 1993, ipo: '1999-01-22', px: 12, vol: 0.55, grow: 0.22, gpu: 1, cpu: 1, note: 'GeForce 256 (1999), CUDA (2007), dominant AI GPUs (H100, Blackwell). Chips made by TSMC.' },
  { id: 'MTK', name: 'MediaTek', tk: '2454', role: 'Designer (fabless)', country: 'Taiwan', founded: 1997, ipo: '2001-07-23', px: 14, vol: 0.45, grow: 0.15, cpu: 1, note: 'Dimensity phone chips; huge in mid-range phones and TVs.' }
];

/* Top CPU & GPU makers TODAY (2026) - real companies, qualitative ranking (Industry screen) */
SE.TOP_TODAY = {
  cpu: [
    ['Intel', 'USA', 'IDM', 'Largest x86 PC & server CPU vendor (Core, Xeon). Also builds chips in its own fabs.'],
    ['AMD', 'USA', 'Designer', 'Ryzen PC and EPYC server CPUs; big share gains in servers since 2017. Made at TSMC.'],
    ['Apple', 'USA', 'Designer', 'M-series (Mac) and A-series (iPhone) chips on Arm architecture. Made at TSMC.'],
    ['Qualcomm', 'USA', 'Designer', 'Snapdragon phone chips; Snapdragon X Arm PC chips.'],
    ['MediaTek', 'Taiwan', 'Designer', 'Dimensity phone chips; ships the most smartphone chips by volume.'],
    ['Arm', 'UK', 'IP licensor', 'Does not sell chips: licenses the CPU designs most phone chips use.'],
    ['Samsung', 'South Korea', 'IDM', 'Exynos phone chips; also memory and foundry.'],
    ['NVIDIA', 'USA', 'Designer', 'Grace Arm server CPUs paired with its AI GPUs.']
  ],
  gpu: [
    ['NVIDIA', 'USA', 'Designer', 'Leader in PC gaming GPUs (GeForce) and, by far, AI data-centre GPUs. CUDA software.'],
    ['AMD', 'USA', 'Designer', 'Radeon gaming GPUs, Instinct AI GPUs, console graphics (PlayStation, Xbox).'],
    ['Intel', 'USA', 'IDM', 'Most integrated laptop graphics; Arc discrete GPUs.'],
    ['Apple', 'USA', 'Designer', 'GPUs built into M- and A-series chips.'],
    ['Qualcomm', 'USA', 'Designer', 'Adreno GPUs in Snapdragon phones.'],
    ['Arm', 'UK', 'IP licensor', 'Mali / Immortalis GPU designs licensed to phone makers.'],
    ['Imagination Technologies', 'UK', 'IP licensor', 'PowerVR GPU designs.']
  ],
  fab: [
    ['TSMC', 'Taiwan', 'Foundry', 'Makes the most advanced chips for Apple, NVIDIA, AMD, Qualcomm.'],
    ['Samsung Foundry', 'South Korea', 'Foundry', 'Second-largest advanced foundry.'],
    ['Intel Foundry', 'USA', 'Foundry', 'Intel\'s fabs, now also open to other designers.'],
    ['SMIC', 'China', 'Foundry', 'China\'s largest foundry.'],
    ['UMC / GlobalFoundries', 'Taiwan / USA', 'Foundry', 'Mature-node chips (cars, radios, power).'],
    ['ASML', 'Netherlands', 'Equipment', 'Only supplier of EUV lithography machines - every leading fab depends on it.']
  ]
};

/* ---------------------------------------------------------------- modern board preview (2026, locked) */
SE.MODERN_PARTS = [
  { id: 'm_cpu', name: 'CPU socket (LGA / AM5-class)', year: 2022, txt: 'Today: 8-24 cores, ~5-6 GHz boost, billions of transistors on 3-4 nm-class nodes, often several chiplets in one package.' },
  { id: 'm_gpu', name: 'Graphics card (GPU)', year: 1999, txt: 'Thousands of small execution lanes working in parallel, with its own fast GDDR memory. Locked until the GPU era.' },
  { id: 'm_ram', name: 'DDR5 memory slots', year: 2021, txt: 'Up to ~6,000-8,000 MT/s per channel. Memory bandwidth = transfer rate x bus width / 8.' },
  { id: 'm_vrm', name: 'Voltage regulator modules (VRM)', year: 1995, txt: 'Switching regulators turn 12 V into ~1 V at hundreds of amps for the CPU.' },
  { id: 'm_chipset', name: 'Chipset (PCH)', year: 1993, txt: 'Hub for USB, SATA and extra PCIe lanes. Replaced the old northbridge + southbridge pair.' },
  { id: 'm_nvme', name: 'M.2 NVMe SSD slots', year: 2013, txt: 'Flash storage straight on PCIe: several GB/s.' },
  { id: 'm_pcie', name: 'PCI Express x16 slot', year: 2004, txt: 'Main slot for the graphics card. PCIe 5.0 x16 ~ 64 GB/s each way.' },
  { id: 'm_bios', name: 'BIOS / UEFI flash chip', year: 1981, txt: 'Firmware that starts the computer. UEFI replaced BIOS from ~2010.' },
  { id: 'm_io', name: 'Rear I/O (USB, network, audio)', year: 1996, txt: 'USB (1996), Ethernet, Wi-Fi, audio codec.' },
  { id: 'm_power', name: '24-pin ATX & 8-pin CPU power', year: 1995, txt: 'ATX standard (1995) power connectors.' },
  { id: 'm_clock', name: 'Clock generator', year: 1971, txt: 'Still a quartz crystal - multiplied up to GHz by PLLs inside the chips.' }
];

/* ---------------------------------------------------------------- market demand (EST / SYN) */
SE.MARKET = {
  baseUnits: 4000,           // chipsets / month in Jan 1971 (EST: the calculator boom; ~8.8M a month by 2001, about the real PC market)
  grow: [[1971, 0.45], [1975, 0.4], [1980, 0.30], [1990, 0.2], [2000, 0.09], [2011, 0]], // yearly growth by period (EST shape)
  waferCost: 40,             // 2-inch wafer processed (EST)
  waferAreaCm2: 19.6,        // 50 mm wafer
  packTest: 9,               // package + test per chip (EST)
  boardParts: 6,             // other parts sold with the chipset (EST)
  fabUpkeep: 2000,           // pilot line monthly cost (EST)
  salary: 1250               // per engineer per month (EST)
};
SE.OVERHEAD = 0.15;          // sales, admin, support and fab depreciation as a share of revenue (real chip makers: 15-25%)

SE.NEWS_1971 = [
  ['1971-01-01', 'A new year: calculator makers are hunting for cheaper ways to build electronic calculators.'],
  ['1971-03-01', 'Busicom (Japan) is testing a calculator built around a set of four custom Intel chips.'],
  ['1971-10-13', 'Intel goes public on NASDAQ at $23.50 a share.'],
  ['1971-11-15', 'Intel advertises the 4004 "micro-programmable computer on a chip" in Electronic News. Your main rival has arrived.'],
  ['1972-04-01', 'Intel launches the 8008, the first 8-bit microprocessor.'],
  ['1972-09-27', 'AMD goes public.'],
  ['1974-04-01', 'Intel launches the 8080: 2 MHz NMOS, $360.'],
  ['1975-01-01', 'The Altair 8800 kit (Intel 8080) is on the cover of Popular Electronics. The home-computer craze begins.'],
  ['1975-09-01', 'MOS Technology sells the 6502 for $25 - a price shock for the industry.'],
  ['1976-07-01', 'Zilog launches the Z80.'],
  ['1977-06-10', 'Apple II ships (MOS 6502). The "1977 trinity": Apple II, Commodore PET, TRS-80.'],
  ['1978-06-08', 'Intel introduces the 16-bit 8086 - the start of x86.'],
  ['1981-08-12', 'IBM launches the IBM PC: Intel 8088 at 4.77 MHz. ERA 3 begins.']
];
