/* ============================================================================
 * SILICON EMPIRE - two more product lines (engine + small UI part). Loaded after permarket.js.
 *  🕹️ Home computer & console CPU (from 1977): the cheap 8-bit and later 32/64-bit chips inside
 *     home computers and game consoles - MOS 6502/6507 (Apple II, Atari 2600), Z80, Ricoh 2A03 (NES),
 *     68000 (Mega Drive), MIPS R3000A (PlayStation), Emotion Engine, Xenon, Cell, AMD console APUs.
 *  📟 Handheld & mobile chip (from 1993): low-power RISC for PDAs, early mobile phones and handheld
 *     consoles - ARM610 (Apple Newton), ARM7 in Nokia phones, StrongARM / XScale PDAs, TI OMAP.
 *     The 📱 smartphone SoC line (2007) stays separate.
 *  Each is unlocked by research, sells by units like the other lines, and competes ONLY with the chips
 *  of its own market (permarket.js): home & console chips / phone & handheld chips.
 *  Market sizes EST (units a month), prices EST.
 * ==========================================================================*/
(function (SE) {
  const R = (o) => { if (!SE.RESEARCH.some(r => r.id === o.id)) SE.RESEARCH.push(o); };
  R({ id: 'homecpu', name: 'Low-cost home computer & console CPU', cat: 'Architecture', cost: 120000, rp: 1200, days: 100, eng: 4, p: 0.7, year: 1977, req: ['nmos', 'stack'],
    principle: 'A cheap, simple 8-bit CPU that a family can afford: the MOS 6502 (about $25) went into the Apple II and Commodore PET, and its 6507 cousin into the Atari 2600 console (1977).',
    gain: 'Unlocks the 🕹️ Home computer & console CPU product line.', diff: 'Medium', apps: 'Home computers, game consoles', lab: 'Low-cost design team', eff: { unlock: 'console' } });
  R({ id: 'lowpower', name: 'Low-power RISC for handhelds', cat: 'Architecture', cost: 4000000, rp: 15000, days: 180, eng: 8, p: 0.65, year: 1993, req: ['pipeline', 'cmos'],
    principle: 'A small, simple RISC core that runs on batteries for days. The ARM610 powered the Apple Newton (1993); ARM7 cores ran Nokia phones and the Game Boy Advance.',
    gain: 'Unlocks the 📟 Handheld & mobile chip product line.', diff: 'High', apps: 'PDAs, mobile phones, handheld consoles', lab: 'Low-power design team', eff: { unlock: 'handheld' } });

  const T = (o) => { if (!SE.PTYPES.some(t => t.id === o.id)) SE.PTYPES.splice(SE.PTYPES.findIndex(t => t.from > o.from), 0, o); };
  T({ id: 'console', icon: '🕹️', name: 'Home computer & console CPU', unlock: 'console', from: 1977, units0: 60000, g: 0.35, price: 25, die: 0.7, pack: 0.8, launch: 600000, rivals: 4, look: 'pc',
    desc: 'The processor inside home computers and game consoles. Cheap, made by the million, and good enough for games.', real: 'MOS 6502 (Apple II, 1977), 6507 (Atari 2600), Z80, Ricoh 2A03 (NES), PlayStation R3000A, Xbox, Cell, AMD console APUs' });
  T({ id: 'handheld', icon: '📟', name: 'Handheld & mobile chip', unlock: 'handheld', from: 1993, units0: 300000, g: 0.45, price: 15, die: 0.5, pack: 0.6, launch: 5000000, rivals: 4, look: 'phone',
    desc: 'Low-power RISC chips for PDAs, mobile phones and handheld consoles: long battery life matters more than raw speed.', real: 'ARM610 (Apple Newton, 1993), ARM7 (Nokia phones, Game Boy Advance), StrongARM, Intel XScale, TI OMAP' });

  // each competes with its own market only
  if (SE.MKT_GROUPS) { SE.MKT_GROUPS.console = ['home']; SE.MKT_GROUPS.handheld = ['mobile']; }
  if (SE.MKT_OWN_ONLY) { SE.MKT_OWN_ONLY.console = 1; SE.MKT_OWN_ONLY.handheld = 1; }
  if (SE.MKT_NAMES) { SE.MKT_NAMES.console = 'home & console'; SE.MKT_NAMES.handheld = 'handheld'; }
  // ratings: the real chip makers of each market (REAL names, SIM numbers)
  if (SE.RIV) {
    SE.RIV.console = [['MOS Technology', '6502 / 6507', 1975, 1990, 0.9], ['Zilog', 'Z80', 1976, 1995, 0.9], ['Motorola', '68000', 1979, 1998, 1.0], ['Ricoh', '2A03 (NES)', 1983, 1995, 0.9],
      ['NEC', 'V810 / VR4300', 1994, 2002, 0.95], ['Toshiba / Sony', 'Emotion Engine', 2000, 2008, 1.0], ['IBM', 'Xenon / Cell / Broadway', 2005, 2014, 1.0], ['AMD', 'Jaguar → Zen 2 APU', 2013, 2100, 1.05], ['NVIDIA', 'Tegra X1 (Switch)', 2017, 2100, 0.95]];
    SE.RIV.handheld = [['ARM / VLSI', 'ARM6 / ARM7', 1993, 2005, 1.0], ['DEC → Intel', 'StrongARM / XScale', 1996, 2006, 0.95], ['Motorola / Freescale', 'DragonBall / i.MX', 1995, 2015, 0.85],
      ['Hitachi', 'SH-3 / SH-4', 1994, 2005, 0.85], ['Qualcomm', 'MSM baseband', 1997, 2100, 1.0], ['Texas Instruments', 'OMAP', 2002, 2012, 1.0], ['Samsung', 'S3C / Exynos', 2002, 2100, 0.9]];
  }
  if (SE.BRAND) Object.assign(SE.BRAND, { Ricoh: 55, NEC: 66, 'Toshiba / Sony': 75, IBM: 80, 'ARM / VLSI': 60, 'DEC → Intel': 70, 'Motorola / Freescale': 66, Hitachi: 62, Samsung: 78 });
  // board options
  if (SE.CFG_KEYS) { SE.CFG_KEYS.console = ['mem', 'power', 'cool', 'store', 'io']; SE.CFG_KEYS.handheld = ['mem', 'power', 'store', 'io']; }
  const LBL = {
    console: { mem: ['64 KB RAM', '512 KB RAM', '4 MB RAM', '32 MB RAM'], power: ['Linear regulator', 'Switching regulator', 'Multi-rail supply', 'High-efficiency supply'], cool: ['No heatsink', 'Small heatsink', 'Heatsink + fan', 'Big fan + heat pipes'],
      store: ['Cartridge port', 'Cartridge + memory card', 'CD-ROM drive', 'DVD / hard disk'], io: ['2 controller ports', '4 controller ports', '+ modem', '+ Ethernet & online'] },
    handheld: { mem: ['512 KB DRAM', '2 MB DRAM', '8 MB DRAM', '32 MB DRAM'], power: ['Basic regulator', 'Low-power regulator', 'PMIC', 'PMIC + charger'], store: ['ROM only', '4 MB flash', '16 MB flash', '64 MB flash'],
      io: ['Serial port', 'IrDA infrared', 'USB + IrDA', 'USB + Wi-Fi / Bluetooth'] }
  };
  const baseLabel = SE.cfgLabel;
  if (baseLabel) SE.cfgLabel = (p, key, lvl) => { const t = LBL[p.type] && LBL[p.type][key]; return t ? t[Math.max(0, Math.min(3, lvl))] : baseLabel(p, key, lvl); };

  /* ---------------------------------------------------------------- UI part: photos for the new lines */
  if (typeof document === 'undefined' || !window.UI || !window.UI.PROD_PHOTO) return;
  const P = window.UI.PROD_PHOTO;
  P.console = P.console || P.pc; P.handheld = P.handheld || P.phone;
})(window.SE);
