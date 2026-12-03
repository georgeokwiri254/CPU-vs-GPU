/* ============================================================================
 * SILICON EMPIRE - new start-up companies (DOM-free). Loaded after permarket.js.
 *  Every month a new chip start-up may be founded (SYN, fictional) in one market:
 *  microcontrollers, phone & embedded, desktop & laptop, workstation & server, or home & consoles.
 *  - About a year after founding it ships its first chip, built to compete with the best chip
 *    on sale in that market (0.92-1.12x its score), usually cheaper. New generations follow every 1.5-3 years.
 *  - Its chips join that market as rivals (Benchmark page + per-market competition in SE.rivalsFor),
 *    so markets keep moving even where real history has gaps or has run out (after 2025).
 *  - After 2+ years with a product it may IPO: it is announced 3 months ahead and then trades on the
 *    Stocks page like any other company (SIM prices).
 *  - Start-ups that fall far behind may be acquired / shut down; listed shareholders are paid out.
 *  State: S.newCos [{ id, name, tk, seg, country, founded, next, gen, chips: [chip], ipoDay, px, vol, grow, dead }].
 * ==========================================================================*/
(function (SE) {
  const SEGS = {
    mcu: { w: 3, from: 1976, code: 'MC', ctype: 'Microcontroller', role: 'microcontrollers', price: 3 },
    mobile: { w: 3, from: 1993, code: 'SoC', ctype: 'Phone & embedded SoC', role: 'phone & embedded chips', price: 25 },
    pc: { w: 2, from: 1978, code: 'X', ctype: 'Desktop PC CPU', role: 'desktop & laptop CPUs', price: 150 },
    ws: { w: 2, from: 1984, code: 'S', ctype: 'Server CPU', role: 'workstation & server CPUs', price: 1200 },
    home: { w: 1, from: 1977, code: 'G', ctype: 'Console & home CPU', role: 'console & home-computer chips', price: 40 }
  };
  const PRE = ['Nova', 'Quanta', 'Helix', 'Vertex', 'Lumen', 'Arcadia', 'Pulse', 'Cobalt', 'Zenith', 'Axion', 'Silica', 'Tera', 'Photon', 'Orbit',
    'Kestrel', 'Nimbus', 'Vector', 'Flux', 'Onyx', 'Cirrus', 'Argon', 'Boreal', 'Cascade', 'Delta', 'Ember', 'Falcon', 'Granite', 'Halo', 'Iris',
    'Juno', 'Krypton', 'Lyra', 'Meridian', 'Nexa', 'Opal', 'Prism', 'Radiant', 'Sable', 'Tidal', 'Umbra', 'Vanta', 'Wren', 'Xeno', 'Yotta', 'Zephyr'];
  const SUF = ['Micro', 'Logic', 'Semiconductor', 'Silicon', 'Devices', 'Systems', 'Labs', 'Circuits', 'Chips', 'Compute'];
  const COUNTRY = ['USA', 'USA', 'USA', 'Taiwan', 'China', 'UK', 'Israel', 'India', 'South Korea', 'Japan', 'Germany', 'Netherlands', 'Canada'];
  SE.NEWCO_MAX = 12;            // start-ups alive at the same time
  SE.NEWCO_PER_SEG = 4;        // at most this many alive in one market
  SE.NEWCO_PACE = 0.2;         // yearly progress start-ups add on top of the newest real chip of their market
  SE.NEWCO_RATE = 0.12;         // chance per month that one is founded (x1.4 after 1995: the fabless boom)

  const R = () => SE.rnd(), between = (a, b) => a + (b - a) * R(), pick = (a) => a[Math.floor(R() * a.length)];
  const iso = (day) => SE.dateOf(day).toISOString().slice(0, 10);
  const S0 = () => SE.S;
  const list = () => (S0().newCos = S0().newCos || []);
  const live = () => list().filter(c => !c.dead);

  // every start-up chip on sale now
  SE.newChipsNow = () => {
    const S = S0(); if (!S || !S.newCos) return [];
    const y = SE.year(), out = [];
    S.newCos.forEach(c => (c.chips || []).forEach(r => { if (SE.dayOf(r.date) <= S.day && (!r.to || y <= r.to)) out.push(r); }));
    return out;
  };
  const baseBench = SE.benchChipsNow;
  SE.benchChipsNow = () => baseBench().concat(SE.newChipsNow());

  // the best chip on sale in a market group (real rivals + bench chips + other start-ups)
  const inGrp = (r, g) => (r.grp || (SE.benchGroupsOf ? SE.benchGroupsOf(r) : ['pc'])).includes(g);
  SE.segBest = function (g, realOnly) {
    const all = SE.rivalsNow().concat(realOnly ? baseBench() : SE.benchChipsNow()).filter(r => inGrp(r, g));
    let best = null, bs = 0; all.forEach(r => { const s = SE.rivalScore(r); if (s > bs) { bs = s; best = r; } });
    return best ? { r: best, s: bs } : null;
  };
  const yf = (d) => +d.slice(0, 4) + (+d.slice(5, 7) - 1) / 12;
  const lastRealMemo = {};
  const lastReal = (g) => lastRealMemo[g] != null ? lastRealMemo[g] : (lastRealMemo[g] = Math.max(0, ...SE.RIVAL_CPUS.concat(SE.BENCH_CPUS).filter(r => r.date && inGrp(r, g)).map(r => yf(r.date))));
  // saves made before the fix above: scale start-up chips back to at most SE.NEWCO_CAP x the best real chip
  SE.NEWCO_CAP = 1.15;
  SE.fixNewChips = function () {
    const S = S0(); if (!S || !S.newCos) return 0; let n = 0;
    S.newCos.forEach(co => (co.chips || []).forEach(r => {
      if (SE.yearFrac() > lastReal(co.seg)) return;
      const b = SE.segBest(co.seg, true), s = SE.scoreOf(r); if (!b || s <= b.s * SE.NEWCO_CAP) return;
      r.kHz = Math.max(1, Math.round(r.kHz * b.s * between(0.95, 1.12) / s)); r.id += 'f'; n++;
    }));
    return n;
  };
  const priceOf = (r) => SE.benchPrice ? SE.benchPrice(r) : (r.price ? SE.rivalPrice(r) : null);

  function design(co) {
    // anchored to the best REAL chip of the market (never to other start-ups, so scores cannot snowball),
    // plus normal industry progress since that chip came out (SE.NEWCO_PACE a year: keeps markets moving after 2025)
    const S = S0(), seg = SEGS[co.seg], b = SE.segBest(co.seg, true); if (!b) return null;
    // the yearly pace only applies AFTER real history runs out for this market (newest real chip ever listed),
    // so while real chips keep coming, start-ups stay within 0.92-1.12x of them (no inflated scores)
    const age = Math.max(0, SE.yearFrac() - lastReal(co.seg));
    const m = between(0.92, 1.12) * Math.pow(1 + SE.NEWCO_PACE, Math.min(age, 30)), k = Math.sqrt(m), y = SE.year();
    const p0 = priceOf(b.r) || seg.price;
    co.gen++;
    const r = {
      id: 'nc_' + co.id + '_' + co.gen, name: co.name.split(' ')[0] + ' ' + seg.code + '-' + (co.gen * 100 + Math.floor(R() * 9) * 10),
      maker: co.name, date: iso(S.day), to: y + 7, bits: b.r.bits, kHz: Math.round((b.r.kHz || 1000) * k),
      avgCycles: +(b.r.avgCycles / k).toFixed(4), clocksPerCycle: b.r.clocksPerCycle || 1, regs: Math.max(b.r.regs || 8, 8), arith: b.r.arith || 1,
      transistors: Math.round((b.r.transistors || 0) * Math.pow(m, 1.2)), feature: b.r.feature, price: Math.max(1, Math.round(p0 * between(0.6, 1.0) * 100) / 100),
      prov: 'SYN start-up chip', grp: [co.seg], ctype: seg.ctype, bonly: 1, newco: co.id,
      note: 'New chip from the start-up ' + co.name + ' (fictional).'
    };
    (co.chips || []).forEach(c => { if (!c.to || c.to > y + 1) c.to = y + 1; });   // older generations leave the shelves
    co.chips.push(r);
    return r;
  }

  function found() {
    const S = S0(), y = SE.year(), segs = Object.keys(SEGS).filter(g => y >= SEGS[g].from && SE.segBest(g, true) && live().filter(c => c.seg === g).length < SE.NEWCO_PER_SEG);
    if (!segs.length) return null;
    const tot = segs.reduce((a, g) => a + SEGS[g].w, 0); let x = R() * tot, seg = segs[0];
    for (const g of segs) { x -= SEGS[g].w; if (x <= 0) { seg = g; break; } }
    const used = {}; (SE.COMPANIES || []).forEach(c => { used[c.name] = 1; used[c.tk] = 1; }); list().forEach(c => { used[c.name] = 1; used[c.tk] = 1; });
    let name = '', tk = '';
    for (let i = 0; i < 30 && (!name || used[name]); i++) name = pick(PRE) + ' ' + pick(SUF);
    if (used[name]) name += ' ' + (list().length + 1);
    tk = (name.replace(/[^A-Z]/g, '') + name.split(' ')[0].slice(1, 3).toUpperCase()).slice(0, 4); let t = tk, n = 2; while (used[t]) t = tk.slice(0, 3) + n++; tk = t;
    const co = { id: 'NC' + (S.newCoSeq = (S.newCoSeq || 0) + 1), name, tk, seg, country: pick(COUNTRY), founded: y, fday: S.day,
      next: S.day + Math.round(between(270, 540)), gen: 0, chips: [], px: +between(9, 24).toFixed(2), vol: +between(0.5, 0.75).toFixed(2), grow: +between(0.10, 0.22).toFixed(3) };
    list().push(co);
    SE.news('🚀 New start-up: ' + co.name + ' (' + co.country + ') will design ' + SEGS[seg].role + '. First chip expected in about a year.', 'market');
    return co;
  }

  // listed / announced start-ups appear in SE.COMPANIES so the Stocks page, CEO investing and payouts all work
  SE.syncNewCos = function () {
    const S = S0(); if (!S) return;
    for (let i = SE.COMPANIES.length - 1; i >= 0; i--) if (SE.COMPANIES[i].sim) SE.COMPANIES.splice(i, 1);
    (S.newCos || []).forEach(c => {
      if (!c.ipoDay) return;
      const o = { id: c.id, name: c.name, tk: c.tk, role: 'Start-up · ' + SEGS[c.seg].role + ' (fabless)', country: c.country, founded: c.founded, ipo: iso(c.ipoDay),
        px: c.px, vol: c.vol, grow: c.grow, cpu: c.seg === 'mobile' ? undefined : 1, sim: 1, note: 'Fictional start-up founded ' + c.founded + '. SIM company and prices.' };
      if (c.dead) o.delist = iso(Math.max(c.dead, c.ipoDay + 1));
      SE.COMPANIES.push(o);
      if (S.stocks && !S.stocks[c.id]) S.stocks[c.id] = { px: 0, h: [], sh: 0, cost: 0 };
    });
  };

  SE.newCoMonth = function () {
    const S = S0(); if (!S || S.over) return;
    const y = SE.year(), rate = SE.NEWCO_RATE * (y >= 1995 ? 1.4 : 1);
    if (live().length < SE.NEWCO_MAX && R() < rate) found();
    let sync = false;
    live().forEach(co => {
      const seg = SEGS[co.seg];
      if (S.day >= co.next) {                       // ship a (new) chip
        const r = design(co);
        if (r) {
          co.next = S.day + Math.round(between(540, 1100));
          SE.news('🆕 ' + co.name + ' launches the ' + r.name + ' (' + seg.ctype.toLowerCase() + ', score ' + Math.round(SE.rivalScore(r)).toLocaleString() + ', $' + r.price + ').', 'market');
          const st = S.stocks && S.stocks[co.id]; if (st && st.px) st.px *= between(1.04, 1.15);
        } else co.next = S.day + 180;
      }
      if (!co.ipoDay && co.chips.length && S.day - co.fday > 730 && R() < 0.06) {   // IPO, announced 3 months ahead
        co.ipoDay = S.day + 90; sync = true;
        SE.news('📈 IPO announced: ' + co.name + ' (' + co.tk + ') will list on ' + SE.fmtDate(co.ipoDay) + '.', 'market');
      }
      const last = co.chips[co.chips.length - 1], best = SE.segBest(co.seg);
      const behind = last && best && S.day - co.fday > 1095 && SE.rivalScore(last) < 0.5 * best.s && R() < 0.04;
      const bought = S.day - co.fday > 2920 && R() < 0.006;        // mature start-ups get bought by bigger firms now and then
      if (behind || bought) {   // acquired / closed
        co.dead = S.day + 1; if (co.ipoDay && co.ipoDay > S.day) co.ipoDay = 0; co.chips.forEach(c => { c.to = Math.min(c.to || y, y); }); sync = true;
        SE.news('🏁 ' + co.name + (co.ipoDay && co.ipoDay <= S.day ? ' was acquired and leaves the stock market.' : ' was acquired after its chips fell behind.'), 'market');
      }
    });
    // keep the save small: forget companies gone for 10+ years
    S.newCos = list().filter(c => !c.dead || S.day - c.dead < 3650);
    if (sync) SE.syncNewCos();
  };

  const prevAfter = SE.afterMonth;
  SE.afterMonth = function () { const r = prevAfter ? prevAfter.apply(this, arguments) : undefined; SE.newCoMonth(); return r; };
  const baseRestore = SE.restore;
  SE.restore = function (j) { const s = baseRestore(j); SE.S.flags = SE.S.flags || {}; if (!SE.S.flags.nc2) { SE.fixNewChips(); SE.S.flags.nc2 = 1; } SE.syncNewCos(); return s; };
  const baseNew = SE.newGame;
  SE.newGame = function (o) { const s = baseNew(o); SE.S.newCos = []; SE.S.flags = SE.S.flags || {}; SE.S.flags.nc2 = 1; SE.syncNewCos(); return s; };
})(window.SE);
