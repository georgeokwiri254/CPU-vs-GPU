/* ============================================================================
 * SILICON EMPIRE - user interface (screens, HUD, panels, game loop)
 * ==========================================================================*/
window.UI = (function () {
  const U = { tab: 'board', speed: 1, sel: null, view: 'beginner', fund: {}, qty: {}, proIdx: 0, lastPage: 0, lastSide: 0 };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fm = (n) => { const a = Math.abs(n), s = n < 0 ? '-$' : '$'; return a >= 1e9 ? s + (a / 1e9).toFixed(2) + 'B' : a >= 1e6 ? s + (a / 1e6).toFixed(2) + 'M' : a >= 1e4 ? s + (a / 1e3).toFixed(1) + 'k' : s + Math.round(a).toLocaleString(); };
  const num = (n, d) => (+n).toLocaleString(undefined, { maximumFractionDigits: d == null ? 0 : d, minimumFractionDigits: d || 0 });
  const pct = (x, d) => (x * 100).toFixed(d == null ? 0 : d) + '%';
  const tag = (t) => `<span class="tag ${t.toLowerCase().split(' ')[0]}">${esc(t)}</span>`;
  U.fm = fm;
  U.PAGES = {};   // extra pages registered by other modules (exec.js)

  /* ---------------------------------------------------------------- storage (desktop app files, or browser storage) */
  const STORE = {
    save(slot, json, meta) { if (window.desktop) return window.desktop.saveSlot(slot, json, meta); try { localStorage.setItem('se_slot' + slot, json); localStorage.setItem('se_meta' + slot, meta); return true; } catch (e) { return false; } },
    load(slot) { if (window.desktop) return window.desktop.loadSlot(slot); try { return localStorage.getItem('se_slot' + slot); } catch (e) { return null; } },
    meta(slot) { let m = null; try { m = window.desktop ? window.desktop.slotMeta(slot) : localStorage.getItem('se_meta' + slot); } catch (e) { } try { return m ? JSON.parse(m) : null; } catch (e) { return null; } }
  };
  U.STORE = STORE;

  /* ---------------------------------------------------------------- screens */
  function screen(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }
  U.screen = screen;

  /* ---------------------------------------------------------------- toasts, ticker, tooltips */
  function toast(text, kind) {
    const el = document.createElement('div'); el.className = 'toast ' + (kind || ''); el.textContent = text;
    const box = $('toasts'); if ([...box.children].some(c => c.textContent === text)) return;
    box.appendChild(el); setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, kind === 'goal' || kind === 'rival' ? 6000 : 4000);
    while (box.children.length > 3) box.firstChild.remove();
  }
  U.toast = toast;
  SE.onNews = (text, kind) => {
    if ($('tickText')) $('tickText').textContent = SE.fmtDate() + '  ·  ' + text;
    if (['good', 'bad', 'rival', 'goal', 'warn'].includes(kind) && U.running) toast(text, kind);
  };
  SE.onMonth = () => { STORE.save(0, SE.serialize(), SE.saveMeta()); };
  document.addEventListener('mouseover', (e) => {
    if (Date.now() - (U.lastTouch || 0) < 900) return;   // phone: tips come from long-press (tips.js), not taps
    const t = e.target.closest('[data-tip]'); const tip = $('tip');
    if (!t) { tip.style.display = 'none'; return; }
    const k = t.dataset.tip; tip.textContent = SE.GLOSSARY[k] || k; tip.style.display = 'block'; tip.style.maxWidth = '';
    const r = t.getBoundingClientRect(); tip.style.left = Math.min(innerWidth - 310, r.left) + 'px'; tip.style.top = (r.bottom + 6 > innerHeight - 80 ? r.top - tip.offsetHeight - 6 : r.bottom + 6) + 'px';
  });

  /* ---------------------------------------------------------------- HUD */
  function eraNow() { const y = SE.year(); return SE.ERAS.find(e => y >= e.from && y <= e.to) || SE.ERAS[1]; }
  function hud() {
    const S = SE.S;
    $('hCo').textContent = S.company; $('hDate').textContent = SE.fmtDate(); $('hEra').textContent = 'ERA ' + eraNow().id + ' · ' + eraNow().name;
    $('hCash').textContent = fm(S.cash); $('hCash').style.color = S.cash < 0 ? 'var(--red)' : '';
    $('hRP').textContent = num(Math.floor(S.rp)) + ' RP'; $('hScore').textContent = num(U.hudScore ? U.hudScore() : SE.myScore(), 0); $('hValue').textContent = fm(SE.companyValue());
    { const l = S.hist[S.hist.length - 1]; const el = $('hNet'); if (el) { el.textContent = l ? fm(l.profit) : '—'; el.style.color = l && l.profit < 0 ? 'var(--red)' : ''; } }
    document.querySelectorAll('#speed button').forEach(b => b.classList.toggle('on', +b.dataset.speed === U.speed));
    const o = SE.currentObjective(), done = Object.keys(S.objDone || {}).length;
    $('goal').innerHTML = o ? `<b>GOAL ${done + 1} / ${SE.OBJECTIVES.length}</b>${esc(o.text)}` : `<b>ALL PHASE 1 GOALS DONE</b>Keep growing, or wait for Phase 2.`;
  }

  /* ---------------------------------------------------------------- live specs per component */
  function specs(id) {
    const S = SE.S, c = S.cpu, b = S.board, k = SE.clockKHz(), bm = SE.myBench();
    if (id === 'cpu') return [
      ['Design', c.name + ' rev ' + c.rev, 'SYN'], ['Data width', c.bits + ' bits', ''], ['Clock (installed / rated)', SE.fmtHz(k) + ' / ' + SE.fmtHz(c.maxKHz), ''],
      ['Transistors', num(c.transistors), ''], ['Process', c.featureUm + ' µm ' + (c.voltage < 15 ? 'NMOS' : 'PMOS') + ' silicon gate', ''], ['Die area', SE.dieAreaMm2(c).toFixed(1) + ' mm²', ''],
      ['Registers', c.regs + ' x ' + c.bits + '-bit', ''], ['Stack depth', c.stack + 1 + ' levels', ''], ['Avg clocks / instruction', (c.clocksPerCycle * c.avgCycles).toFixed(1), ''],
      ['Speed', num(bm.ips / 1000, 1) + ' kIPS', 'MODEL'], ['Supply', c.voltage + ' V', '']];
    if (id === 'rom') return [['ROM chips', b.rom + ' installed / ' + b.romMax + ' sockets', ''], ['Program space', num(b.rom * 256) + ' bytes', ''], ['Per chip', '256 x 8 bits + 4-bit port', 'REAL'], ['Max on MCS-4', '16 chips = 4 KB', 'REAL']];
    if (id === 'ram') return [['RAM chips', b.ram + ' installed / ' + b.ramMax + ' sockets', ''], ['Data space', num(b.ram * 80) + ' nibbles (' + b.ram * 40 + ' bytes)', ''], ['Per chip', '320 bits = 4 x 20 nibbles', 'REAL'], ['Type', 'Dynamic (refreshed)', '']];
    if (id === 'clock') return [['Crystal', SE.fmtHz(b.crystalKHz), ''], ['CPU rated maximum', SE.fmtHz(c.maxKHz), ''], ['Clock period', (1e3 / k).toFixed(2) + ' µs', ''], ['Instruction cycle', (c.clocksPerCycle * 1e3 / k).toFixed(1) + ' µs (' + c.clocksPerCycle + ' clocks)', ''], ['Phases', 'φ1, φ2 (non-overlapping)', 'REAL']];
    if (id === 'psu') return [['Type', b.psu === 'regulated' ? 'Regulated linear, 8 W' : 'Basic linear, 3 W', ''], ['Board load', SE.boardPower().toFixed(2) + ' W', 'MODEL'], ['Headroom', (SE.psuWatts() - SE.boardPower()).toFixed(2) + ' W', ''], ['Logic supply', c.voltage + ' V', '']];
    if (id === 'io') return [['I/O chips', b.io + ' / ' + b.ioMax, ''], ['Output lines', b.io * 10, ''], ['Product feature bonus', '+' + pct(0.04 * b.io), 'MODEL']];
    if (id === 'bus') { const bw = bm.ips * c.bits / 8; return [['Width', c.bits + ' bits', ''], ['Multiplexed', c.bits === 4 ? 'yes: address + data share wires' : 'no', ''], ['Effective bandwidth', num(bw / 1000, 1) + ' kB/s', 'MODEL'], ['Formula', 'transfers/s x width / 8', '']]; }
    if (id === 'drivers') return [['Transistors', '32 bipolar', 'EST'], ['Job', 'current amplifiers', '']];
    if (id === 'edge') return [['Contacts', '33 gold fingers', 'EST'], ['Carries', 'power, keyboard, printer', '']];
    if (id === 'caps') return [['Bulk filter', '2 x 2200 µF', 'EST'], ['Decoupling', 'ceramic discs at each chip', '']];
    return [];
  }
  function tiles(id) {
    const S = SE.S;
    if (id === 'cpu') { const t = SE.cpuTemp(); return [['Unit cost', fm(SE.unitCost()), 'g'], ['Power', SE.cpuPower(S.cpu, SE.clockKHz()).toFixed(2) + ' W', 'c'], ['Temp', t.toFixed(0) + ' °C', t > 85 ? 'r' : t > 70 ? 'g' : 'a'], ['Yield', pct(SE.yieldOf(S.cpu)), 'a'], ['Good dies / wafer', SE.goodDies(S.cpu), 'c'], ['Reliability', pct(SE.reliability()), 'm']]; }
    const each = { rom: [180, 0.3], ram: [150, 0.25], io: [90, 0.15], clock: [400, 0.05], psu: [1500, 0], drivers: [24, 0.5], edge: [8, 0], caps: [6, 0], bus: [0, 0] }[id] || [0, 0];
    return [['Part cost', each[0] ? fm(each[0]) : '—', 'g'], ['Power', each[1] ? each[1] + ' W' : (id === 'psu' ? SE.boardPower().toFixed(2) + ' W load' : '—'), 'c'], ['Temp', id === 'psu' ? (SE.overPower() ? 'HOT' : 'OK') : 'normal', SE.overPower() && id === 'psu' ? 'r' : 'a']];
  }
  // expected improvements for the upgrade box
  function withBoard(change, fn) { const b = SE.S.board, keep = JSON.stringify(b); Object.assign(b, change); const v = fn(); SE.S.board = JSON.parse(keep); return v; }
  function upgradeBox(id) {
    const S = SE.S, b = S.board, U2 = SE.UPGRADES;
    const btn = (what, label, extra) => { const why = SE.upgradeCheck(what); return `<div class="row"><button class="btn ${why ? '' : 'acid'}" data-act="upgrade" data-what="${what}" ${why ? 'disabled' : ''}>${esc(label)}</button><span class="mono g">${U2[what] && U2[what].cost ? fm(U2[what].cost) : ''}</span></div><div class="why">${esc(why || extra || U2[what].note)}</div>`; };
    if (id === 'cpu') {
      const nk = Math.min(b.crystalKHz, S.next.maxKHz), now = SE.myScore(), next = SE.scoreOf(S.next, b, nk), nextFull = SE.scoreOf(S.next, b, S.next.maxKHz);
      return `<div class="upg"><div>${S.pending.length ? 'Finished research waiting for silicon: <b class="a">' + S.pending.map(i => SE.RESEARCH.find(r => r.id === i).name).join(', ') + '</b>' : 'No finished CPU research waiting.'}</div>
        ${S.pending.length ? `<div>Expected score: <b class="c mono">${num(now)}</b> → <b class="a mono">${num(next)}</b>${nextFull > next + 0.5 ? ' (<b class="a mono">' + num(nextFull) + '</b> with a faster crystal)' : ''}</div>` : ''}
        ${btn('tapeout', 'Tape-out ' + S.cpu.name + ' rev ' + String.fromCharCode(S.cpu.rev.charCodeAt(0) + 1))}
        <div class="why">Compatible: same 16-pin socket and bus on this board. An 8-bit design needs the wider bus it brings with it.</div></div>`;
    }
    if (id === 'rom') { const ff = SE.featureFactor(), ff2 = withBoard({ rom: b.rom + 1 }, SE.featureFactor); return `<div class="upg">${btn('rom', 'Install ROM chip ' + b.rom)}<div>Expected: product appeal <b class="a">+${pct(ff2 / ff - 1, 1)}</b>, power +0.3 W.</div></div>`; }
    if (id === 'ram') { const ff = SE.featureFactor(), ff2 = withBoard({ ram: b.ram + 1 }, SE.featureFactor); return `<div class="upg">${btn('ram', 'Install RAM chip ' + b.ram)}<div>Expected: product appeal <b class="a">+${pct(ff2 / ff - 1, 1)}</b>, power +0.25 W.</div></div>`; }
    if (id === 'io') return `<div class="upg">${btn('io', 'Install I/O chip')}<div>Expected: product appeal <b class="a">+4%</b> (drives more devices).</div></div>`;
    if (id === 'clock') { const now = SE.myScore(), up = withBoard({ crystalKHz: S.cpu.maxKHz }, SE.myScore); return `<div class="upg">${btn('crystal', 'Install ' + SE.fmtHz(S.cpu.maxKHz) + ' crystal')}<div>Expected score <b class="c mono">${num(now)}</b> → <b class="a mono">${num(up)}</b>. Power rises with frequency.</div></div>`; }
    if (id === 'psu') return `<div class="upg"><div class="bar"><i style="width:${Math.min(100, SE.boardPower() / SE.psuWatts() * 100)}%;${SE.overPower() ? 'background:var(--red)' : ''}"></i></div><div class="why">Load ${SE.boardPower().toFixed(2)} W of ${SE.psuWatts()} W rating</div>${btn('psu', 'Install regulated supply')}</div>`;
    return `<div class="why">${esc((SE.COMPONENTS[id] || {}).upgrade || '')}</div>`;
  }
  function researchList(ids) {
    if (!ids || !ids.length) return '<div class="muted">No research for this part in Phase 1.</div>';
    return '<div class="rlist">' + ids.map(id => { const r = SE.RESEARCH.find(x => x.id === id), st = SE.S.research[id]; const why = SE.canStart(id, 1);
      return `<div class="ri"><span class="state ${st.state}">${st.state.toUpperCase()}</span><span>${esc(r.name)}</span>${(st.state === 'open' || st.state === 'failed') ? `<button class="btn sm ${why ? '' : 'cyan'}" data-act="research" data-id="${id}" data-fund="1" ${why ? 'disabled title="' + esc(why) + '"' : ''}>${fm(SE.quote(id, 1).cost)} · ${SE.quote(id, 1).rp} RP</button>` : st.state === 'locked' ? `<small class="muted">${r.year > SE.yearFrac() ? 'from ' + r.year : 'needs prereqs'}</small>` : ''}</div>`; }).join('') + '</div>';
  }

  /* ---------------------------------------------------------------- side panel */
  function side() {
    const el = $('side'); if (!el || !SE.S) return;
    const keep = el.scrollTop;
    const own = U.sideFor && U.sideFor();   // assembly guide / research teacher (assembly.js, teacher.js)
    if (own) { U.lastSide = performance.now(); if (own === el._seH) return; el._seH = own; el.innerHTML = own; if (U.annotate) U.annotate(el); el.scrollTop = el._seKeep === own.slice(0, 200) ? keep : 0; el._seKeep = own.slice(0, 200); return; }
    el._seH = null;
    el.innerHTML = U.sel ? (U.extraCard && U.extraCard(U.sel.id)) || (U.sel.id.startsWith('b_') && U.blockCard ? U.blockCard(U.sel.id) : U.sel.id.startsWith('m_') ? modernCard(U.sel.id) : inspector(U.sel)) : overview();
    if (U.annotate) U.annotate(el);
    el.scrollTop = keep;
    U.lastSide = performance.now();
  }
  function inspector(sel) {
    const id = sel.id, C = SE.COMPONENTS[id]; if (!C) return overview();
    const col = { cyan: '', magenta: 'm', acid: 'a', gold: 'g' }[C.color] || '';
    const adv = U.view === 'advanced', b = SE.S.board;
    let warn = '';
    if (sel.kind === 'empty') warn = `<div class="sec"><b class="a">EMPTY SOCKET.</b> You can install a chip here.</div>`;
    if (sel.kind === 'locked') warn = `<div class="sec"><b class="g">🔒 LOCKED SOCKET.</b> This board can't address more ${id.toUpperCase()} chips yet. Research <b>Increased memory capacity</b> to unlock it.</div>`;
    const flow = (t, arr, cl) => `<div><b class="${cl}">${t}</b><ul>${arr.map(x => '<li>' + esc(x) + '</li>').join('')}</ul></div>`;
    const beg = !adv && U.partGuide && U.PART_GUIDE && U.PART_GUIDE[id];   // Beginner: plain-words guide (partguide.js); engineer parts fold away
    const sig = `<div class="sec"><h4>Signals: input → process → output</h4><div class="flow">${flow('INPUT', C.inputs, 'c')}<div class="arrow">➜</div>${flow('PROCESS', C.process, 'm')}<div class="arrow">➜</div>${flow('OUTPUT', C.outputs, 'a')}</div></div>`;
    const eng = `<div class="sec"><h4>Electrical operating principle</h4>${esc(C.principle)}</div>
      <div class="sec"><h4>Internal structure (cutaway)</h4><div class="cut">${BOARD.cut(id)}</div>${C.img2 ? `<figure class="hero" style="margin:8px 0 0"><img src="${C.img2}" alt="" style="height:150px"><figcaption>${esc(C.img2cap)}</figcaption></figure>` : ''}</div>
      <div class="sec"><h4>Performance limitations</h4><ul style="margin:0;padding-left:16px">${C.limits.map(x => '<li>' + esc(x) + '</li>').join('')}</ul></div>`;
    return `<div class="side-h"><h3 class="${col || 'c'}">${esc(C.name)}</h3><div class="seg mode-seg"><button data-act="view" data-v="beginner" class="${adv ? '' : 'on'}">Beginner</button><button data-act="view" data-v="advanced" class="${adv ? 'on' : ''}">Engineer</button></div><button class="btn sm" data-act="deselect" title="Close (Esc)">✕</button></div>
      <figure class="hero ${col}"><img src="${C.img}" alt=""><figcaption>${esc(C.imgcap || 'Real photo')} · photo: Wikimedia Commons (see Roadmap → Credits)</figcaption></figure>
      ${warn}
      ${beg ? U.partGuide(id) : `<div class="sec"><h4>1 · What it is</h4>${esc(adv ? C.advanced : C.beginner)}</div>${sig}`}
      <div class="sec"><h4>Current specifications <span class="tag est">LIVE</span></h4><table class="kv">${specs(id).map(r => `<tr><td>${esc(r[0])} ${r[2] ? tag(r[2]) : ''}</td><td>${esc(r[1])}</td></tr>`).join('')}</table></div>
      <div class="sec"><h4>Cost · power · temperature</h4><div class="tiles">${tiles(id).map(t => `<div class="tile"><small>${t[0]}</small><b class="${t[2]}">${t[1]}</b></div>`).join('')}</div></div>
      ${beg ? `<details class="sec eng" ${U.engOpen ? 'open' : ''}><summary>🔬 ENGINEER DETAILS · signals, physics, cutaway, limits</summary>${sig}${eng}</details>` : eng}
      <div class="sec"><h4>Available research</h4>${researchList(C.research)}</div>
      <div class="sec"><h4>Upgrade · compatibility · expected improvement</h4>${upgradeBox(id)}</div>
      ${U.upHistory ? U.upHistory(id) : ''}
      ${id === 'cpu' ? `<div class="sec"><h4>Software that runs this CPU (1971)</h4>Programs are written as <b>machine code</b> (binary numbers) or in <b>assembly language</b> (short words like <span class="mono c">FIM</span>, <span class="mono c">ADD</span>, <span class="mono c">JCN</span>) and turned into binary by an assembler. Intel's 4004 tools ran on time-sharing mainframes; programmers typed on Teletype ASR-33 terminals and stored programs on punched paper tape.${(SE.S.research.software || {}).state === 'done' ? ' <b class="a">Your cross-assembler is finished.</b>' : ''}<figure class="hero g" style="margin:8px 0 0"><img src="img/tape.jpg" alt="" style="height:110px"><figcaption>Punched paper tape: each row of holes is one byte (public domain)</figcaption></figure></div>` : ''}`;
  }
  function modernCard(id) {
    const p = SE.MODERN_PARTS.find(x => x.id === id), era = SE.ERAS.find(e => p.year >= e.from && p.year <= e.to) || SE.ERAS[7];
    return `<div class="side-h"><h3 class="m">${esc(p.name)}</h3><button class="btn sm" data-act="deselect">✕</button></div>
      <figure class="hero m"><img src="${id === 'm_gpu' ? 'img/gpudie.jpg' : id === 'm_vrm' ? 'img/vrm.jpg' : 'img/modernboard.jpg'}" alt=""><figcaption>Real photo · Wikimedia Commons</figcaption></figure>
      ${SE.S && SE.year() >= p.year ? `<div class="sec"><h4>✅ Unlocked technology</h4><b class="g">Available since ${p.year}</b> · Era ${era.id}: ${esc(era.name)}<p>${esc(p.txt)}</p><p class="muted">It is ${SE.year()}: this part is standard on today's boards, and your product lines already use it.</p></div>` : `<div class="sec"><h4>🔒 Locked technology</h4><b class="g">Available from ${p.year}</b> · Era ${era.id}: ${esc(era.name)}<p>${esc(p.txt)}</p><p class="muted">You are in ${SE.S ? SE.year() : 1971}. This part needs voltages, buses and sockets that do not exist yet. It unlocks when history reaches ${p.year}.</p></div>`}`;
  }
  function overview() {
    const S = SE.S, done = S.objDone || {};
    const act = S.active.map(a => { const r = SE.RESEARCH.find(x => x.id === a.id); return `<div style="margin:6px 0"><div style="display:flex;justify-content:space-between"><span>${esc(r.name)}</span><span class="mono muted">${Math.ceil(a.left)} d · ${pct(a.p)}</span></div><div class="bar"><i style="width:${(1 - a.left / a.total) * 100}%"></i></div></div>`; }).join('') || '<div class="muted">No research running. Open the Research tab.</div>';
    return `<div class="side-h"><h3 class="a">LAB OVERVIEW</h3></div>
      <figure class="hero a"><img src="img/asr33.jpg" alt=""><figcaption>Teletype ASR-33: how 1971 engineers typed programs (photo: ArnoldReinhold, CC BY-SA 3.0)</figcaption></figure>
      <div class="sec">Click any part of the motherboard to inspect it: what it does, how electricity moves through it, what it costs and how to upgrade it.</div>
      ${U.sideExtra ? U.sideExtra() : ''}
      ${U.upRecent ? U.upRecent() : ''}
      <div class="sec"><h4>Goals</h4><ol class="objs">${SE.OBJECTIVES.map(o => `<li class="${done[o.id] ? 'done' : (SE.currentObjective() === o ? 'cur' : '')}">${esc(o.text)}</li>`).join('')}</ol></div>
      <div class="sec"><h4>Research in progress <span class="mono">${S.active.length}/${SE.labLevel().slots}</span></h4>${act}${S.pending.length ? `<div style="margin-top:8px" class="a">⚡ ${S.pending.length} finished CPU upgrade(s) waiting for tape-out. Click the CPU.</div>` : ''}</div>
      <div class="sec"><h4>Your lab</h4><table class="kv"><tr><td>Laboratory</td><td>${esc(SE.labLevel().name)}</td></tr><tr><td>Engineers</td><td>${S.engineers} (${SE.freeEngineers()} free)</td></tr><tr><td data-tip="rp">Research per day</td><td>${SE.rpPerDay().toFixed(1)} RP</td></tr><tr><td>Last month sales</td><td>${S.hist.length ? num(S.hist[S.hist.length - 1].units) + ' chips' : '—'}</td></tr></table></div>
      <div class="sec locks"><h4>Locked technologies</h4>${SE.LOCKED_TECH.map(t => `<div class="lk"><b>${t.year}</b><span><b style="color:#fff;font-family:var(--f-body)">${esc(t.name)}</b><br><span class="muted">${esc(t.note)}</span></span></div>`).join('')}</div>`;
  }

  /* ---------------------------------------------------------------- pages */
  function page() {
    const v = $('view-' + U.tab); if (!v || U.tab === 'board') return;
    const keep = v.scrollTop, keyOf = (e) => { const all = v.getElementsByTagName(e.tagName); let i = 0; for (const x of all) { if (x === e) break; if (x.className === e.className) i++; } return e.tagName + '|' + e.className + '|' + i; };
    const keepX = []; v.querySelectorAll('div, table').forEach(e => { if (e.scrollLeft > 0) keepX.push([keyOf(e), e.scrollLeft]); });
    v.innerHTML = (U.PAGES[U.tab] || ({ research: pResearch, bench: pBench, company: pCompany, market: pMarket, industry: pIndustry, roadmap: pRoadmap })[U.tab])();
    if (U.afterPage) U.afterPage(v);
    if (U.annotate) U.annotate(v);
    v.scrollTop = keep; if (keepX.length) v.querySelectorAll('div, table').forEach(e => { const m = keepX.find(z => z[0] === keyOf(e)); if (m) e.scrollLeft = m[1]; });
    U.lastPage = performance.now();
  }
  function pResearch() {
    const S = SE.S, L2 = SE.LAB_LEVELS[S.labLvl];
    const card = (r) => {
      const st = S.research[r.id], f = U.fund[r.id] || 1, q = SE.quote(r.id, f), why = SE.canStart(r.id, f), a = S.active.find(x => x.id === r.id);
      const reqs = r.req.map(id => { const d = S.research[id].state === 'done'; return `<span class="${d ? 'a' : 'r'}">${d ? '✓' : '✗'} ${esc(SE.RESEARCH.find(x => x.id === id).name)}</span>`; }).join(', ');
      return `<div class="card ${st.state}${U.teachR === r.id ? ' teach-on' : ''}" data-rid="${r.id}" title="Click the card: a beginner lesson opens in the Lab overview panel"><span class="cat tag ${r.cat === 'Process' ? 'est' : r.cat === 'Software' ? 'syn' : 'real'}">${r.cat.toUpperCase()}</span><h5>${esc(r.name)}</h5>
        <div class="p">${esc(r.principle)}</div>
        <div class="nums"><div><small>Cost</small><b class="g">${fm(q.cost)}</b></div><div><small>RP</small><b class="m">${q.rp}</b></div><div><small>Time</small><b>${q.days} d</b></div><div><small>Success</small><b class="${q.p > .7 ? 'a' : 'g'}">${pct(q.p)}</b></div></div>
        <div class="gain">▲ ${esc(r.gain)}</div><button class="btn sm teach-b" data-act="teachR" data-id="${r.id}">🎓 Explain for beginners</button>
        <details><summary>Engineering details</summary><div class="p">Engineers needed: <b>${r.eng}</b> · Lab equipment: ${esc(r.lab)} · Manufacturing difficulty: ${esc(r.diff)} · Uses: ${esc(r.apps)} · Historical date: ${r.year}${st.tries ? ' · Failed attempts: ' + st.tries : ''}</div></details>
        ${r.req.length ? `<div class="req">Requires: ${reqs}</div>` : ''}
        ${st.state === 'locked' && r.year > SE.yearFrac() ? `<div class="req">🔒 Historically invented in <b class="g">${r.year}</b>${S.mode === 'alt' ? ' (alternative history: you may try early at a premium)' : SE.openFromDay ? ` · early development opens <b class="c">${SE.fmtDate(SE.openFromDay(r))}</b> (6 months before)` : ''}</div>` : ''}
        ${S.mode !== 'alt' && SE.readyFromDay && r.year > 1971 && st.state !== 'done' && SE.yearFrac() < SE.readyFrom(r) && st.state !== 'locked' ? `<div class="req" style="color:var(--gold)">⏳ ${SE.yearFrac() < r.year ? `Early development: the real inventor ships in <b>${r.year}</b>.` : `Just invented (${r.year}) by the industry leader.`} Your version can be ready from <b>${SE.fmtDate(SE.readyFromDay(r))}</b> at the earliest${q.pre ? ` · starting ${Math.round(q.monthsEarly)} months early: +${Math.round(q.monthsEarly * 2.5)}% cost, −${Math.round(q.monthsEarly)}% success` : ''}.</div>` : ''}
        ${a ? `<div><div style="display:flex;justify-content:space-between;font-size:11px"><span class="c">${a.wait ? '⏳ READY · WAITING FOR THE BREAKTHROUGH' : 'IN PROGRESS'}</span><span class="mono">${a.wait && SE.readyFromDay ? 'finishes ' + SE.fmtDate(SE.readyFromDay(r)) : Math.ceil(a.left) + ' days left'}</span></div><div class="bar"><i style="width:${(1 - a.left / a.total) * 100}%"></i></div></div><div class="act">${(function () { const w = SE.finishCheck ? SE.finishCheck(a) : 'n/a'; return SE.finishNow ? `<button class="btn sm acid" data-act="finishR" data-id="${r.id}" ${w ? 'disabled' : ''} title="${esc(w || 'Pay the rest of the budget and finish today (success chance still applies)')}">⚡ Finish now (${fm(SE.rushCost(a))})</button>` : ''; })()}<button class="btn sm red" data-act="cancelR" data-id="${r.id}">Cancel (recover 50% RP)</button></div>${(function () { const w = SE.finishCheck ? SE.finishCheck(a) : ''; return w ? `<div class="why">${esc(w)}</div>` : ''; })()}` : ''}
        ${st.state === 'done' ? `<div class="a">✓ COMPLETE${S.pending.includes(r.id) ? ' · waiting for tape-out' : ''}</div>` : ''}
        ${(st.state === 'open' || st.state === 'failed') && !a ? `<div class="act"><div class="seg">${[0.5, 1, 2].map(x => `<button data-act="fund" data-id="${r.id}" data-f="${x}" class="${f === x ? 'on' : ''}">${SE.FUND[x].label}</button>`).join('')}</div><button class="btn ${why ? '' : 'cyan'}" data-act="research" data-id="${r.id}" data-fund="${f}" ${why ? 'disabled' : ''}>${st.state === 'failed' ? 'Retry' : 'Invest'}</button></div>${why ? `<div class="why">${esc(why)}</div>` : ''}` : ''}
      </div>`;
    };
    const groups = [['In progress', r => S.research[r.id].state === 'active'], ['Available now', r => ['open', 'failed'].includes(S.research[r.id].state)], ['Locked', r => S.research[r.id].state === 'locked'], ['Completed', r => S.research[r.id].state === 'done']];
    return (U.researchTop ? U.researchTop() : '') + `<h2>Research &amp; development <em>laboratory</em></h2><p class="lead">Research costs <b class="g">money</b> (salaries, equipment, materials) and <b class="m">RP</b> (knowledge your engineers build up each day). Money makes research possible but never guarantees it: every project has a chance of failure. Lean funding is cheaper but slower and riskier; crash funding is fast but costs double.</p>
      <div class="toolbar"><span class="stat">RP <b class="m">${num(Math.floor(S.rp))}</b> <span class="muted">+${SE.rpPerDay().toFixed(1)}/day</span></span><span class="stat">Engineers <b>${S.engineers}</b> <span class="muted">(${SE.freeEngineers()} free · see the 👷 Talent tab)</span></span><span class="stat">Lab <b>${esc(SE.labLevel().name)}</b> <span class="muted">${S.active.length}/${SE.labLevel().slots} slots</span></span>
        <button class="btn sm acid" data-act="upgrade" data-what="hire" ${SE.upgradeCheck('hire') ? 'disabled' : ''}>👷 Hire best-value engineer</button><button class="btn sm" data-act="fire" ${SE.freeEngineers() < 1 || S.engineers <= 1 ? 'disabled' : ''}>Let one go</button>
        <button class="btn sm magenta" data-act="experiment" ${S.cash < 1500 ? 'disabled' : ''} title="Pay for materials and test runs: +${Math.round(15 * SE.labLevel().rpMult)} RP">Lab experiment ($1,500 → +${Math.round(15 * SE.labLevel().rpMult)} RP)</button>
        <button class="btn sm magenta" data-act="experiment" data-big="1" ${S.cash < SE.BIG_EXP_RP * 100 ? 'disabled' : ''} title="A large test programme: +1,000,000 RP for $100M (same $100 per RP)">🧪 Big experiment ($100M → +1M RP)</button>
        ${S.active.length ? `<button class="btn sm acid" data-act="finishAll" title="Rush every running project that is allowed to finish">⚡ Finish all running</button>` : ''}
        ${L2 ? `<button class="btn sm gold" data-act="upgrade" data-what="lab" ${SE.upgradeCheck('lab') ? 'disabled' : ''}>Upgrade to ${esc(L2.name)} (${fm(L2.cost)})</button>` : ''}</div>
      ${groups.map(([t, f]) => { const list = SE.RESEARCH.filter(f); return list.length ? `<h3>${t} · ${list.length}</h3><div class="cards">${list.map(card).join('')}</div>` : ''; }).join('')}`;
  }
  // readable times and speeds: 3 significant digits in the best unit
  const sig = (v) => v >= 100 ? Math.round(v).toString() : v >= 10 ? v.toFixed(1) : v.toFixed(2);
  const tF = (s) => s >= 1 ? sig(s) + ' s' : s >= 1e-3 ? sig(s * 1e3) + ' ms' : s >= 1e-6 ? sig(s * 1e6) + ' µs' : s >= 1e-9 ? sig(s * 1e9) + ' ns' : sig(s * 1e12) + ' ps';
  const ipsF = (v) => v >= 1e12 ? sig(v / 1e12) + ' T' : v >= 1e9 ? sig(v / 1e9) + ' G' : v >= 1e6 ? sig(v / 1e6) + ' M' : v >= 1e3 ? sig(v / 1e3) + ' k' : sig(v);
  // sortable benchmark columns: [key, heading, numeric, value(r, S)]; empty values always go last
  const BCOLS = [
    ['name', 'Processor', 0, r => r.name.replace(/^[^A-Za-z0-9]+/, '').toLowerCase()], ['type', 'Type', 0, r => U.chipType(r)], ['yr', 'Year', 0, r => +r.yr || null],
    ['bits', 'Bits', 1, r => r.c.bits], ['clock', 'Clock', 1, r => r.k], ['ips', 'Instructions / s', 1, r => r.b.ips],
    ['add', '8-digit add', 1, r => r.b.add], ['mul', 'Multiply', 1, r => r.b.mul], ['mem', 'Mem scan', 1, r => r.b.mem],
    ['score', 'Score', 1, r => r.score], ['price', 'Price', 1, (r, S) => r.me && !r.prod ? S.price : r.price || null]];
  U.benchSortClick = function (k) {
    const c = BCOLS.find(x => x[0] === k), s = U.benchSort;
    if (!c) U.benchSort = null;
    else if (!s || s.k !== k) U.benchSort = { k, d: c[2] && !['add', 'mul', 'mem'].includes(k) ? -1 : 1 };   // numbers: best first (big, or fast times)
    else if (s.n) U.benchSort = null; else U.benchSort = { k, d: -s.d, n: 1 };
    page();
  };
  function pBench() {
    const S = SE.S, mine = SE.myBench(), rows = [];
    rows.push({ name: S.cpu.name + ' rev ' + S.cpu.rev + ' (yours)', yr: SE.year(), c: S.cpu, b: mine, me: true, k: SE.clockKHz() });
    if (S.pending.length) { const nk = S.next.maxKHz; rows.push({ name: 'Next revision (tape-out' + (nk > S.board.crystalKHz ? ' + faster crystal)' : ')'), yr: SE.year(), c: S.next, b: SE.benchOf(S.next, S.board, nk), next: true, k: nk }); }
    SE.rivalsNow().forEach(r => rows.push({ id: r.id, name: r.name, maker: r.maker, yr: r.date ? r.date.slice(0, 4) : r.from, c: r, b: SE.benchOf(r), k: r.kHz, price: SE.rivalPrice(r), prov: r.prov }));
    if (U.benchExtra) U.benchExtra(rows);
    const mkt = rows.slice();   // market rivals only: the explainer keeps comparing against these
    if (SE.benchChipsNow) SE.benchChipsNow().forEach(r => rows.push({ id: r.id, name: r.name, maker: r.maker, yr: r.date.slice(0, 4), c: r, b: SE.benchOf(r), k: r.kHz, price: SE.benchPrice ? SE.benchPrice(r) : r.price ? SE.rivalPrice(r) : null, estP: !r.price && !!r.estPrice, prov: r.prov, ctype: r.ctype, grp: r.grp, bonly: 1 }));
    rows.forEach(r => r.score = r.score0 || SE.scoreFrom(r.b));
    const G = SE.BENCH_GROUPS || [['all', 'All chips']], grp = G.some(g => g[0] === U.benchGrp) ? U.benchGrp : 'all';
    const inGrp = (r, g) => { const mine = !!(r.me || r.next); if (g === 'all') return true; if (g === 'mine') return mine; if (mine) return U.benchMineAlways !== false && (SE.benchGroupsOf ? SE.benchGroupsOf(r) : ['pc']).includes(g); return (SE.benchGroupsOf ? SE.benchGroupsOf(r) : ['pc']).includes(g); };
    const cnt = (g) => rows.filter(r => !(r.me || r.next) || g === 'mine').filter(r => inGrp(r, g)).length;
    const shown = rows.filter(r => inGrp(r, grp));
    const max = Math.max(...shown.map(r => r.score));
    const running = U.benchRun && performance.now() - U.benchRun < 1400;
    const last = S.bench;
    const bs = U.benchSort && U.benchSort.k ? U.benchSort : null, col = bs && BCOLS.find(c => c[0] === bs.k), view = shown.slice();
    if (col) { const val = (r) => col[3](r, S); view.sort((a, b) => { const x = val(a), y = val(b); if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1; return (typeof x === 'string' ? x.localeCompare(y) : x - y) * bs.d; }); }
    return `<h2>Benchmark <em>lab</em> <span class="badge-model">MODELED ESTIMATE · NOT MANUFACTURER DATA</span></h2>
      <p class="lead">Every chip is run through the same four test programs in a simplified engineering model. Score 100 = Intel 4004. Only processors that exist in ${SE.year()} are shown.</p>
      <div class="toolbar"><button class="btn big cyan" data-act="bench" ${running ? 'disabled' : ''}>${running ? 'Running test programs…' : '▶ Run benchmark on your board'}</button>
        ${last ? `<span class="stat">Last run ${SE.fmtDate(last.d)}: score <b class="c">${num(last.score)}</b></span>` : '<span class="muted">Not run yet.</span>'}</div>
      ${running ? `<div class="panel">${SE.TASKS.map((t, i) => `<div class="hbar"><span>${t.name}</span><div class="b"><i style="width:0;animation:fillbar 1.2s ${i * 0.15}s ease-out forwards"></i></div></div>`).join('')}<style>@keyframes fillbar{to{width:100%}}</style></div>` : ''}
      <h3>Results</h3>
      <div class="seg bgrp" style="flex-wrap:wrap;margin:0 0 6px">${G.map(g => `<button data-act="bgrp" data-g="${g[0]}" class="${grp === g[0] ? 'on' : ''}">${g[1]} <small class="muted">${cnt(g[0])}</small></button>`).join('')}</div>
      ${grp !== 'all' && grp !== 'mine' ? `<div style="margin:0 0 4px"><button class="btn sm ${U.benchMineAlways !== false ? 'acid' : ''}" data-act="bmine">${U.benchMineAlways !== false ? '✓ Your chips in this market shown' : '○ Your chips hidden'}</button></div>` : ''}
      <p class="muted" style="font-size:11px;margin:0 0 4px">Workstation, server, phone and microcontroller chips compete only with your product line in <b>their</b> market (marked <b class="r">rival of …</b>); chips marked <b>bench only</b> are in markets you do not sell in yet. Click a column heading to sort (click again to reverse, a third time to reset).${bs ? ' <button class="btn sm" data-act="bsort" data-k="">Reset order</button>' : ''}</p>
      <table class="t bsort"><tr>${BCOLS.map(c => `<th class="${c[2] ? 'n' : ''}${bs && bs.k === c[0] ? ' on' : ''}" data-act="bsort" data-k="${c[0]}" title="Sort by ${c[1]}">${c[1]}${bs && bs.k === c[0] ? (bs.d > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr>
        ${view.map(r => `<tr class="${r.me ? 'me' : ''}"><td>${esc(r.name)}${r.prov ? ' ' + tag(r.prov.split(' ')[0]) : ''}</td><td class="ctype">${esc(U.chipType(r))}${r.bonly ? ((SE.benchRivalOf ? SE.benchRivalOf(r.c) : []).length ? (function (L) { return '<br><small class="r" title="Competes with: ' + esc(L.join(', ')) + '">rival of ' + (L.length === 1 ? esc(L[0]) : L.length + ' of your lines') + '</small>'; })(SE.benchRivalOf(r.c)) : '<br><small class="muted" title="You do not sell in this market yet: speed comparison only">bench only</small>') : ''}</td><td>${r.yr}</td><td class="n">${r.c.bits}</td><td class="n">${SE.fmtHz(r.k)}</td><td class="n">${ipsF(r.b.ips)}</td><td class="n">${tF(r.b.add / 1e6)}</td><td class="n">${tF(r.b.mul / 1e3)}</td><td class="n">${tF(r.b.mem / 1e3)}</td><td class="n"><b>${num(r.score)}</b></td><td class="n">${r.me && !r.prod ? fm(S.price) : r.price ? fm(r.price) + (r.estP ? ' <small class="muted" title="Made in-house, never sold on its own: estimated chip value">EST</small>' : '') : '—'}</td></tr>`).join('')}</table>
      <div class="panel" style="margin-top:10px">${view.map(r => `<div class="hbar ${r.me ? 'me' : ''}"><span>${esc(r.name)}</span><div class="b"><i style="width:${r.score / max * 100}%"></i></div><em>${num(r.score)}</em></div>`).join('')}</div>
      ${U.benchExplain ? U.benchExplain(mkt) : ''}
      <h3>How the numbers are worked out</h3>
      <div class="grid2"><div>
        <div class="formula">CPU time = Instructions × CPI / f<small>Instructions = how many steps the program needs · CPI = clock ticks per instruction (${(S.cpu.clocksPerCycle * S.cpu.avgCycles).toFixed(1)} for your chip) · f = clock frequency in Hz (${num(SE.clockKHz() * 1000)} Hz)</small></div>
        <div class="formula">Speed-up = old time / new time<small>A score of 200 means the four programs finish twice as fast as on a 4004.</small></div>
        <div class="formula">Score = 100 × (geometric mean of the 4 speed-ups vs Intel 4004)</div>
      </div><div>
        <div class="formula">Dynamic power ≈ a × C × V² × f<small>a = how many transistors switch · C = capacitance (smaller transistors = less) · V = supply voltage (${S.cpu.voltage} V) · f = clock. Your CPU: ${SE.cpuPower(S.cpu, SE.clockKHz()).toFixed(2)} W</small></div>
        <div class="formula">Memory bandwidth = transfer rate × bus width / 8<small>Your chip: ${num(mine.ips / 1000, 1)} k transfers/s × ${S.cpu.bits} bits / 8 = ${num(mine.ips * S.cpu.bits / 8 / 1000, 1)} kB/s</small></div>
        <div class="formula">Amdahl's law: speed-up = 1 / ((1 − p) + p / s)<small>If only part p of a job gets faster by s, the rest limits you. Example: doubling only the arithmetic (p = 0.4) gives 1 / (0.6 + 0.2) = 1.25×, not 2×.</small></div>
      </div></div>
      <h3>The four test programs</h3><table class="t">${SE.TASKS.map(t => `<tr><td><b>${t.name}</b></td><td class="muted">${t.what}</td></tr>`).join('')}</table>`;
  }
  function chart(series, w, h) {
    const all = series.flatMap(s => s.v); if (!all.length) return '<div class="muted">No data yet: wait for the first month to end.</div>';
    const mn = Math.min(0, ...all), mx = Math.max(1, ...all), n = Math.max(...series.map(s => s.v.length));
    const X = (i) => 40 + i * (w - 50) / Math.max(1, n - 1), Y = (v) => h - 20 - (v - mn) / (mx - mn) * (h - 34);
    return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto"><line x1="40" x2="${w - 10}" y1="${Y(0)}" y2="${Y(0)}" stroke="#2a3646"/><text x="36" y="${Y(mx) + 4}" text-anchor="end" font-size="10" fill="#8a98a8">${fm(mx)}</text><text x="36" y="${Y(mn) + 4}" text-anchor="end" font-size="10" fill="#8a98a8">${fm(mn)}</text>
      ${series.map(s => `<polyline fill="none" stroke="${s.c}" stroke-width="2" points="${s.v.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ')}" style="filter:drop-shadow(0 0 4px ${s.c})"/>`).join('')}
      ${series.map((s, i) => `<text x="${50 + i * 110}" y="${h - 4}" font-size="11" fill="${s.c}">■ ${s.l}</text>`).join('')}</svg>`;
  }
  function pCompany() {
    const S = SE.S, h = S.hist.slice(-24), last = h[h.length - 1] || {}, shares = SE.marketShares(), uc = SE.unitCost();
    return `<h2>${esc(S.company)} · <em>company &amp; production</em></h2><p class="lead">Founder: ${esc(S.founder)}${S.execs && S.execs.ceo ? ' · CEO: ' + esc(S.execs.ceo.name) : ' (also acting CEO)'}. You sell processor chipsets (CPU + memory + I/O chips) to calculator and terminal makers. Sales depend on your benchmark score, price, reliability, software support and product features, compared with every rival on the market.</p>
      <div class="grid3">
        <div class="panel"><div class="tiles"><div class="tile"><small>Cash</small><b class="g">${fm(S.cash)}</b></div><div class="tile"><small>Revenue (last mo)</small><b class="g">${fm(last.rev || 0)}</b></div><div class="tile"><small>Profit (last mo)</small><b class="${(last.profit || 0) < 0 ? 'r' : 'a'}">${fm(last.profit || 0)}</b></div><div class="tile"><small>Units sold</small><b>${num(last.units || 0)}</b></div><div class="tile"><small>Market share</small><b class="c">${pct(last.share || 0)}</b></div><div class="tile"><small>Company value</small><b class="a">${fm(SE.companyValue())}</b></div></div></div>
        <div class="panel"><h4 style="margin:0 0 6px" class="muted">PRICE PER CHIPSET</h4><input type="range" min="5" max="2500" step="1" value="${S.price}" data-act="price" id="priceIn"><div style="display:flex;justify-content:space-between"><b class="g mono" id="priceOut">${fm(S.price)}</b><span class="muted">unit cost <b class="mono">${fm(uc)}</b> · margin <b class="mono ${S.price > uc ? 'a' : 'r'}" id="marginOut">${pct(1 - uc / S.price)}</b></span></div>
          <div class="why" id="shareOut">Projected share now: ${pct(shares[0].share, 1)} of ${num(SE.demandUnits())} chips/month</div>
          <div style="margin-top:8px"><button class="btn sm ${S.production ? 'acid' : 'red'}" data-act="production">${S.production ? '● Production ON' : '○ Production OFF'}</button></div></div>
        <div class="panel"><h4 style="margin:0 0 6px" class="muted">PILOT FAB LINE</h4><table class="kv"><tr><td>Wafers / month</td><td>${S.wafers}</td></tr><tr><td data-tip="wafer">Wafer area</td><td>${num(S.fab.waferCm2 || 19.6, 0)} cm² (${Math.round(Math.sqrt((S.fab.waferCm2 || 19.6) / Math.PI) * 20)} mm)</td></tr><tr><td data-tip="yield">Yield</td><td>${pct(SE.yieldOf(S.cpu))}</td></tr><tr><td>Good dies / wafer</td><td>${SE.goodDies(S.cpu)}</td></tr><tr><td>Capacity</td><td>${num(SE.capacity())} chips/mo</td></tr><tr><td data-tip="Defects per cm² on the wafer">Defect density D</td><td>${S.fab.defectD.toFixed(2)} /cm²</td></tr></table>
          <button class="btn sm acid" style="margin-top:6px" data-act="upgrade" data-what="fab" ${SE.upgradeCheck('fab') ? 'disabled' : ''}>Add capacity +${SE.fabAdd()} wafers (${fm(SE.fabCost())})</button></div>
      </div>
      <div class="grid2" style="margin-top:12px"><div class="panel"><h4 style="margin:0 0 6px" class="muted">REVENUE · PROFIT · CASH (24 months)</h4>${chart([{ v: h.map(x => x.rev), c: '#FFC940', l: 'Revenue' }, { v: h.map(x => x.profit), c: '#B6FF00', l: 'Profit' }, { v: h.map(x => x.cash), c: '#00E5FF', l: 'Cash' }], 560, 200)}</div>
        <div class="panel"><h4 style="margin:0 0 6px" class="muted">MARKET SHARE NOW</h4>${shares.sort((a, b) => b.share - a.share).map(s => `<div class="hbar ${s.me ? 'me' : ''}"><span>${esc(s.name)} <small class="muted">${esc(s.maker)}</small></span><div class="b"><i style="width:${s.share * 100}%"></i></div><em>${pct(s.share, 1)}</em></div>`).join('')}
          <p class="muted" style="font-size:11px">Market: ${num(SE.demandUnits())} chipsets / month (SYN growth model). Customers weigh score, price, reliability (${pct(SE.reliability())}), software support and features.</p></div></div>
      <h3>Monthly profit &amp; loss</h3>
      <table class="t"><tr><th>Month</th><th class="n">Units</th><th class="n">Revenue</th><th class="n">Cost of goods</th><th class="n">Gross profit</th><th class="n">Opex + R&amp;D</th><th class="n">Net profit</th><th class="n">Cash</th></tr>
        ${S.hist.slice(-12).reverse().map(x => `<tr><td>${SE.fmtMonth(x.d - 1)}</td><td class="n">${num(x.units)}</td><td class="n">${fm(x.rev)}</td><td class="n">${fm(x.cogs)}</td><td class="n">${fm(x.rev - x.cogs)}</td><td class="n">${fm(x.exp)}</td><td class="n ${x.profit < 0 ? 'r' : 'a'}">${fm(x.profit)}</td><td class="n">${fm(x.cash)}</td></tr>`).join('') || '<tr><td colspan="8" class="muted">The first month has not ended yet.</td></tr>'}</table>
      <div class="formula" style="margin-top:10px">Gross profit = Revenue − Cost of goods sold<small>Cost of goods = wafers used × ${fm(SE.waferCost())} + per chip (package &amp; test ${fm(SE.packCost())} + ${SE.memChips()} memory/I-O chips × ${fm(SE.memCost())})</small></div>
      <div class="formula">Yield = e<sup>−D × A</sup> = e<sup>−${S.fab.defectD.toFixed(2)} × ${(SE.dieAreaMm2(S.cpu) / 100).toFixed(3)}</sup> = ${pct(SE.yieldOf(S.cpu), 1)}<small>D = defects per cm² · A = die area in cm²</small></div>`;
  }
  function spark(h) {
    if (!h || h.length < 2) return ''; const mn = Math.min(...h), mx = Math.max(...h), up = h[h.length - 1] >= h[0];
    return `<svg class="spark" viewBox="0 0 110 26"><polyline fill="none" stroke="${up ? '#B6FF00' : '#FF3B3B'}" stroke-width="1.5" points="${h.map((v, i) => (i * 110 / (h.length - 1)).toFixed(1) + ',' + (24 - (v - mn) / ((mx - mn) || 1) * 22).toFixed(1)).join(' ')}"/></svg>`;
  }
  function pMarket() {
    const S = SE.S, list = SE.COMPANIES.filter(c => S.stocks[c.id].px), soon = SE.COMPANIES.filter(c => !S.stocks[c.id].px && !SE.listed(c) && SE.dayOf(typeof c.ipo === 'number' ? c.ipo + '-01-01' : c.ipo) > S.day);
    const pv = SE.portfolioValue(), cost = Object.values(S.stocks).reduce((a, s) => a + s.cost, 0);
    return `<h2>Stock <em>market</em></h2><p class="lead">Invest spare company cash in other chip companies. Companies appear only when they really went public (e.g. Intel 13 Oct 1971, NVIDIA 22 Jan 1999). <span class="tag syn">SIM</span> Share prices here are fictional gameplay prices driven by the simulation, not real market history. Virtual money only. 1% brokerage per trade.</p>
      <div class="toolbar"><span class="stat">Portfolio <b class="g">${fm(pv)}</b></span><span class="stat">Paid <b>${fm(cost)}</b></span><span class="stat">Gain <b class="${pv - cost >= 0 ? 'a' : 'r'}">${fm(pv - cost)}</b></span><span class="stat">Your company: ${S.pub ? `<b class="g">${esc(S.pub.tk)} ${fm(S.pub.px)}</b> <span class="muted">· market value ${fm(S.pub.shares * S.pub.px)} · you own ${(S.founderStake * 100).toFixed(1)}%</span>` : `<b class="m">private</b> <span class="muted">· go public from the 🏢 Group page</span>`}</span>${(S.subs || []).filter(x => x.pub).map(x => `<span class="stat">${esc(x.name)}: <b class="g">${esc(x.pub.tk)} ${fm(x.pub.px)}</b></span>`).join('')}</div>
      <table class="t"><tr><th>Ticker</th><th>Company</th><th>Business model</th><th class="n">Price <span class="tag syn">SIM</span></th><th>5-year trend</th><th class="n">Market cap*</th><th class="n">Held</th><th class="n">Value</th><th>Trade</th></tr>
        ${list.map(c => { const st = S.stocks[c.id], q = U.qty[c.id] || 100; return `<tr><td class="mono c">${c.tk}</td><td><b>${esc(c.name)}</b> <small class="muted">${esc(c.country)}</small></td><td class="muted">${esc(c.role)}</td><td class="n">$${st.px.toFixed(2)}</td><td>${spark(st.h)}</td><td class="n muted">${fm(st.px * 1e6 * (c.id === 'IBM' ? 116 : 30))}</td><td class="n">${num(st.sh)}</td><td class="n g">${st.sh ? fm(st.sh * st.px) : ''}</td>
          <td class="trade"><input class="qty" type="number" min="1" value="${q}" data-qty="${c.id}"> <button class="btn sm acid" data-act="trade" data-id="${c.id}" data-s="1">Buy</button> <button class="btn sm" data-act="trade" data-id="${c.id}" data-s="-1" ${st.sh ? '' : 'disabled'}>Sell</button></td></tr>`; }).join('')}</table>
      <p class="muted" style="font-size:11px">* Market cap shown with a simplified share count (SIM).</p>
      <h3>Coming to the market later (REAL IPO dates)</h3>
      <div class="cards">${soon.map(c => `<div class="card locked"><span class="cat tag lock">${typeof c.ipo === 'number' ? c.ipo : c.ipo.slice(0, 4)}</span><h5>${esc(c.name)} · ${c.tk}</h5><div class="p">${esc(c.note)}</div><div class="req">Founded ${c.founded} · ${esc(c.role)}</div></div>`).join('')}</div>`;
  }
  function pIndustry() {
    const T = SE.TOP_TODAY, y = SE.year();
    const col = (title, list, cl) => `<div class="panel"><h4 style="margin:0 0 4px" class="${cl}">${title}</h4>${list.map((r, i) => `<div class="co-card"><b>${i + 1}</b><div><span class="who">${esc(r[0])}</span> <span class="tag ${r[2] === 'Designer' ? 'real' : r[2] === 'Foundry' ? 'est' : 'syn'}">${esc(r[2])}</span> <small class="muted">${esc(r[1])}</small><br><span class="muted">${esc(r[3])}</span></div></div>`).join('')}</div>`;
    const now = SE.COMPANIES.filter(c => c.founded <= y);
    return `<h2>The <em>semiconductor industry</em></h2><p class="lead">Who makes the world's processors? Companies play very different roles: some only <b>design</b> chips (fabless), some only <b>manufacture</b> chips for others (foundries), some do both (IDMs), some sell <b>designs</b> (IP licensors), and some build the <b>machines</b> and <b>software</b> everyone else needs.</p>
      <h3>How a chip gets made today: the supply chain</h3>
      <div class="chain"><div><b class="m">EDA SOFTWARE</b>Synopsys, Cadence, Siemens EDA: tools to design and check chips</div><i>➜</i><div><b class="c">CHIP DESIGNERS</b>NVIDIA, AMD, Apple, Qualcomm, MediaTek (fabless) + Arm (licenses designs)</div><i>➜</i><div><b class="a">FOUNDRY</b>TSMC, Samsung Foundry, Intel Foundry build the wafers</div><i>➜</i><div><b class="g">PACKAGING &amp; TEST</b>dies cut, packaged (incl. advanced 2.5D/3D packaging)</div><i>➜</i><div><b>SYSTEM MAKERS</b>Dell, HP, Lenovo, ASUS, MSI, Gigabyte build PCs and servers</div></div>
      <div class="chain" style="margin-top:6px"><div><b class="g">EQUIPMENT</b>ASML (lithography), Applied Materials, Lam Research, Tokyo Electron, KLA (inspection)</div><div><b class="m">MEMORY</b>Samsung, SK hynix, Micron, Kioxia: DRAM, HBM, NAND flash</div><div><b class="c">IDM (DESIGN + FAB)</b>Intel, Samsung, Texas Instruments</div></div>
      <h3>Top CPU &amp; GPU makers in the world today (2026) <span class="tag real">REAL</span></h3>
      <div class="grid3">${col('CPU / PROCESSORS', T.cpu, 'c')}${col('GPU / GRAPHICS &amp; AI', T.gpu, 'a')}${col('FOUNDRIES &amp; KEY SUPPLIERS', T.fab, 'g')}</div>
      <p class="muted" style="font-size:11px">Ranking is qualitative, based on public reporting up to 2025-26. Real company names are used for education only; no endorsement implied.</p>
      <h3>Companies that exist in your year (${y})</h3>
      <table class="t"><tr><th>Company</th><th>Founded</th><th>Business model</th><th>Country</th><th>Story</th></tr>${now.map(c => `<tr><td><b>${esc(c.name)}</b></td><td class="mono">${c.founded}</td><td>${esc(c.role)}</td><td class="muted">${esc(c.country)}</td><td class="muted">${esc(c.note)}</td></tr>`).join('')}</table>
      <p class="muted">Not founded yet in ${y}: ${SE.COMPANIES.filter(c => c.founded > y).map(c => esc(c.name) + ' (' + c.founded + ')').join(', ')}.</p>`;
  }
  function pRoadmap() {
    const y = SE.year(), phases = ['Interactive motherboard & 1971 campaign', 'Binary, transistors & logic-gate lab', 'CPU architecture & instruction simulator', 'RAM, storage & motherboard upgrades', 'Semiconductor fabrication factory', 'Research economics & product manufacturing', 'GPU design & graphics processing', 'Software engineering & developer ecosystems', 'Competitors & full financial market', 'Full history & future research'];
    return `<h2>Roadmap: <em>from the first PC to the future</em></h2><p class="lead">The game moves one step at a time. You are in <b class="c">${y}</b>. Later eras, components and laboratories unlock as history (and the game's development phases) move forward.</p>
      <div class="era-row">${SE.ERAS.map(e => `<div class="era ${y >= e.from && y <= e.to ? 'now' : y < e.from ? 'future' : ''}"><img src="${e.img}" alt=""><div class="in"><small>ERA ${e.id} · ${e.short}</small><b>${esc(e.name)}</b><p>${esc(e.text)}</p></div></div>`).join('')}</div>
      <h3>Game development phases</h3><table class="t">${phases.map((p, i) => `<tr><td class="mono ${i === 0 ? 'a' : 'muted'}">PHASE ${i + 1}</td><td>${esc(p)}</td><td>${i === 0 ? '<span class="state done">PLAYABLE</span>' : '<span class="state locked">LATER</span>'}</td></tr>`).join('')}</table>
      <h3>Photo credits (Wikimedia Commons)</h3><div class="muted" style="font-size:11px;columns:2">${CREDITS.map(c => `<div>${esc(c)}</div>`).join('')}</div>`;
  }
  const CREDITS = ['Intel C4004 - Thomas Nguyen, CC BY-SA 4.0', 'Intel 4004 chip layout - Wikimedia Commons (Intel 1971 layout, see file page)', 'Intel 4004 on Busicom board - MaltaGC, CC BY-SA 4.0', 'Busicom 141-PF & P4002 - Christian Bassow, CC BY-SA 4.0', 'ENIAC - US Army, public domain', 'Vacuum tubes - Stefan Riepl, CC BY-SA 2.0 de', 'Transistors - Mister rf, CC BY-SA 3.0', 'Microchips - Zephyris, CC BY-SA 3.0', 'Wafers 2-8 inch - CC BY-SA 3.0', 'IBM PC 5150 - CC BY-SA 3.0', 'Teletype ASR-33 - ArnoldReinhold, CC BY-SA 3.0', 'Crystal oscillator - Omegatron, CC BY-SA 3.0', 'Paper tapes - TedColes, public domain', 'Magnetic core memory - Mister rf, CC BY-SA 4.0', 'Clean room - public domain', 'Silicon ingot - Don DeBold, CC BY 2.0', 'Autostep i-line stepper - a13ean, CC BY-SA 3.0', 'Printed circuit board - Ashley Pomeroy, CC BY 4.0', 'VRM X570 - StefanEnDev, CC0', 'TU104 GPU die - Wikimedia Commons (see file page)', 'Modern motherboard close-up - Wikimedia Commons (see file page)', 'Transformer - Wikimedia Commons (see file page)'];

  /* ---------------------------------------------------------------- tabs & board modes */
  function setTab(t) {
    U.tab = t; document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'view-' + t));
    if (t === 'board') BOARD.draw(true); else page();
  }
  function setBoardMode(m) {
    BOARD.mode = m; document.querySelectorAll('#boardMode button').forEach(b => b.classList.toggle('on', b.dataset.bm === m || (m === 'prod' && b.dataset.bm === 'render')));
    $('boardWrap').classList.toggle('hidden', m === 'photo'); $('photoWrap').classList.toggle('hidden', m !== 'photo');
    $('photoHot').innerHTML = BOARD.PHOTO_HOT.map(h => `<div data-pick="${h[0]}" style="left:${h[1]}%;top:${h[2]}%;width:${h[3]}%;height:${h[4]}%"><span>${esc(h[5])}</span></div>`).join('');
    BOARD.reset && BOARD.reset(); BOARD.draw(true);
  }
  function pick(id, i, kind) {
    U.sel = { id, i, kind }; BOARD.sel = id;
    if (id === 'cpu') SE.S.obj.inspect = 1;
    BOARD.draw(); side();
  }

  /* ---------------------------------------------------------------- modals: menu, saves, prologue, news, modern preview */
  function modal(html) { $('modalBody').innerHTML = html; $('modal').classList.add('on'); }
  function closeModal() { $('modal').classList.remove('on'); }
  function slotRow(slot, mode) {
    const m = STORE.meta(slot), label = slot === 0 ? 'Autosave' : (U.SLOT_NAMES || {})[slot] ? U.SLOT_NAMES[slot] : slot > 90 ? 'Earlier autosave ' + (slot - 90) : 'Slot ' + slot;
    return `<div class="slot"><b class="mono c">${label}</b><span>${m ? esc(m.company) + ' · ' + esc(m.date) + ' · ' + fm(m.cash) + ' <small class="muted">' + new Date(m.saved).toLocaleString() + '</small>' : '<span class="muted">empty</span>'}</span>
      ${mode === 'save' && slot ? `<button class="btn sm acid" data-act="saveSlot" data-slot="${slot}">Save here</button>` : ''}${m ? `<button class="btn sm cyan" data-act="loadSlot" data-slot="${slot}">Load</button>` : ''}</div>`;
  }
  function menu() {
    modal(`<h2>Menu</h2><h4 class="muted">SAVE / LOAD</h4>${[1, 2, 3].map(s => slotRow(s, 'save')).join('')}${slotRow(0, 'load')}${[89, 90, 91, 92, 93].filter(s => STORE.meta(s)).map(s => slotRow(s, 'load')).join('')}
      <h4 class="muted" style="margin-top:14px">INJECT MONEY</h4><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><input id="injAmt" type="number" min="1" step="1000" value="100000" style="width:150px"><button class="btn gold" data-act="inject">Add to company cash</button>${[50000, 250000, 1000000].map(v => `<button class="btn sm" data-act="inject" data-v="${v}">+${fm(v)}</button>`).join('')}</div>
      <p class="muted" style="font-size:11px;margin:4px 0 0">Founder investment (sandbox). Recorded in the news log. Current cash: <b class="g">${fm(SE.S.cash)}</b></p>
      <h4 class="muted" style="margin-top:14px">GAME</h4><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="newsLog">News log</button><button class="btn" data-act="prologue">Prologue</button><button class="btn red" data-act="restartAsk">Restart company</button><button class="btn" data-act="quitTitle">Save &amp; exit to title</button></div>
      <p class="muted" style="font-size:11px;margin-top:12px">Keys: Space = pause · 1 / 2 / 3 = speed · Esc = close · mouse wheel = zoom the board, drag to pan. Saves are stored ${window.desktop ? 'as files in your Silicon Empire app-data folder' : 'in this browser'}.</p>`);
  }
  function loadMenu() { modal(`<h2>Load game</h2>${[0, 1, 2, 3].map(s => slotRow(s, 'load')).join('')}${[89, 90, 91, 92, 93].filter(s => STORE.meta(s)).map(s => slotRow(s, 'load')).join('')}<p class="muted" style="font-size:12px">The autosave runs every 30 seconds, every game month and when the app goes to the background. Starting a new company moves the old autosave to "Earlier autosave" instead of overwriting it.</p>`); }
  function prologue() {
    const p = SE.PROLOGUE[U.proIdx];
    modal(`<h2>Prologue · before the microprocessor</h2><div class="pro"><img src="${p.img}" alt=""><div><div class="yr">${esc(p.year)}</div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div></div>
      <div class="dots">${SE.PROLOGUE.map((_, i) => `<i class="${i === U.proIdx ? 'on' : ''}"></i>`).join('')}</div>
      <div class="row-actions"><button class="btn" data-act="proPrev" ${U.proIdx ? '' : 'disabled'}>◀ Back</button>${U.proIdx < SE.PROLOGUE.length - 1 ? '<button class="btn magenta" data-act="proNext">Next ▶</button>' : `<button class="btn cyan" data-act="${SE.S && U.running ? 'closeModal' : 'newco'}">${SE.S && U.running ? 'Back to the lab' : 'Found your company ▶'}</button>`}</div>`);
  }
  function previewModern() {
    modal(`<h2>2026 motherboard preview <span class="tag lock">LOCKED</span></h2><p class="muted">This is where the journey ends up. Click a part to see what it is and when it becomes available. None of it can be installed in 1971.</p>
      <svg id="modSvg" viewBox="0 0 1600 1000" style="width:100%;height:auto;border:1px solid rgba(255,0,200,.4);border-radius:10px;background:#000">${BOARD.renderModern()}</svg><div id="modInfo" class="panel" style="margin-top:8px">Click a component.</div>`);
    $('modSvg').addEventListener('click', (e) => { const h = e.target.closest('.hot'); if (!h) return; const p = SE.MODERN_PARTS.find(x => x.id === h.dataset.id); $('modInfo').innerHTML = `<b class="m">${esc(p.name)}</b> · <b class="g">from ${p.year}</b><br>${esc(p.txt)}`; });
  }
  function newsLog() { modal(`<h2>News log</h2><div class="newslog">${SE.S.news.map(n => `<div class="n ${n.k}"><small>${SE.fmtDate(n.d)}</small>${esc(n.t)}</div>`).join('')}</div>`); }

  /* ---------------------------------------------------------------- start / load */
  function enterGame() {
    screen('game'); closeModal(); U.running = true; U.sel = null; BOARD.sel = null;
    if (!BOARD.svg) BOARD.mount($('boardSvg'), pick);
    setBoardMode('render'); setTab('board'); hud(); side(); BOARD.draw(true);
    $('tickText').textContent = SE.S.news[0] ? SE.fmtDate(SE.S.news[0].d) + '  ·  ' + SE.S.news[0].t : '';
    setSpeed(SE.S.day === 0 ? 0 : 1);
  }
  function startGame() {
    SE.newGame({ company: $('ncCompany').value.trim() || 'Silicon Empire Inc.', founder: $('ncFounder').value.trim() || 'Founder', chip: ($('ncChip').value.trim() || 'SE-4').toUpperCase(), mode: $('ncMode').value, difficulty: $('ncDiff').value });
    enterGame();
    toast('Welcome to the lab. Click the gold CPU chip to see how it works. Press ▶ to start time.', 'goal');
  }
  function loadSlot(slot) {
    const j = STORE.load(slot); if (!j) return toast('That slot is empty.', 'bad');
    try { SE.restore(j); enterGame(); toast('Game loaded: ' + SE.fmtDate(), 'good'); } catch (e) { toast('Could not load: ' + e.message, 'bad'); }
  }
  function setSpeed(s) { U.speed = s; if (BOARD.svg) s ? BOARD.svg.unpauseAnimations() : BOARD.svg.pauseAnimations(); hud(); }

  /* ---------------------------------------------------------------- actions */
  const ACT = {
    bsort: (el) => U.benchSortClick(el.dataset.k),
    bgrp: (el) => { U.benchGrp = el.dataset.g; page(); },
    bmine: () => { U.benchMineAlways = U.benchMineAlways === false; page(); },
    newco: () => { closeModal(); screen('newco'); }, toTitle: () => screen('title'), startGame, loadMenu, prologue: () => { U.proIdx = 0; prologue(); }, proNext: () => { U.proIdx++; prologue(); }, proPrev: () => { U.proIdx--; prologue(); },
    previewModern, closeModal, menu, newsLog,
    inject: (el) => { const v = Math.floor(+(el.dataset.v || $('injAmt').value)); if (!(v > 0)) return toast('Enter an amount above $0.', 'bad'); SE.addCash(v); toast('Injected ' + fm(v) + ' into ' + SE.S.company + '.', 'good'); hud(); side(); if (U.tab !== 'board') page(); menu(); },
    saveSlot: (el) => { const ok = STORE.save(+el.dataset.slot, SE.serialize(), SE.saveMeta()); toast(ok ? 'Saved to slot ' + el.dataset.slot : 'Save failed', ok ? 'good' : 'bad'); menu(); },
    loadSlot: (el) => loadSlot(+el.dataset.slot),
    restartAsk: () => modal(`<h2>Restart?</h2><p>This starts a new company in 1971. Unsaved progress is lost.</p><div class="row-actions"><button class="btn" data-act="menu">Cancel</button><button class="btn red" data-act="restart">Restart</button></div>`),
    restart: () => { closeModal(); U.running = false; screen('newco'); },
    quitTitle: () => { STORE.save(0, SE.serialize(), SE.saveMeta()); closeModal(); U.running = false; screen('title'); },
    zoomIn: () => BOARD.zoom(1.25), zoomOut: () => BOARD.zoom(0.8), zoomReset: () => BOARD.reset(),
    signals: (el) => { BOARD.signals = !BOARD.signals; el.classList.toggle('on', BOARD.signals); el.textContent = BOARD.signals ? 'Signals ●' : 'Signals ○'; BOARD.draw(true); if (!U.speed) BOARD.svg.pauseAnimations(); },
    deselect: () => { U.sel = null; BOARD.sel = null; BOARD.draw(); side(); },
    view: (el) => { U.view = el.dataset.v; side(); },
    research: (el) => { const why = SE.startResearch(el.dataset.id, +el.dataset.fund); if (why) toast(why, 'bad'); refresh(true); },
    cancelR: (el) => { SE.cancelResearch(el.dataset.id); refresh(true); },
    fund: (el) => { U.fund[el.dataset.id] = +el.dataset.f; page(); },
    upgrade: (el) => { const why = SE.upgrade(el.dataset.what); if (why) toast(why, 'bad'); else if (el.dataset.what !== 'tapeout') toast(SE.UPGRADES[el.dataset.what] ? SE.UPGRADES[el.dataset.what].name + ': done' : 'Done', 'good'); refresh(true); },
    fire: () => { const why = SE.fire(); if (why) toast(why, 'bad'); refresh(true); },
    finishR: (el) => { const why = SE.finishNow(el.dataset.id); if (why) toast(why, 'bad'); refresh(true); },
    finishAll: () => { const n = SE.finishAllNow(); toast(n ? '⚡ ' + n + ' project' + (n > 1 ? 's' : '') + ' finished' : 'Nothing could be rushed (waiting for breakthroughs or short of cash).', n ? 'good' : 'bad'); refresh(true); },
    experiment: (el) => { const big = el && el.dataset && el.dataset.big === '1', why = SE.experiment(big); if (why) toast(why, 'bad'); else if (big) toast('+1,000,000 RP', 'good'); refresh(true); },
    bench: () => { U.benchRun = performance.now(); page(); setTimeout(() => { const r = SE.runBenchmark(); toast('Benchmark complete: score ' + Math.round(r.score) + ' (Intel 4004 = 100)', 'good'); refresh(true); }, 1400); },
    production: () => { SE.S.production = !SE.S.production; page(); },
    trade: (el) => { const id = el.dataset.id, q = Math.max(1, Math.floor(+(document.querySelector(`[data-qty="${id}"]`) || {}).value || 1)); U.qty[id] = q; const why = SE.trade(id, q * +el.dataset.s); if (why) toast(why, 'bad'); refresh(true); }
  };
  function refresh(force) { SE.advV = (SE.advV || 0) + 1; hud(); side(); if (U.tab !== 'board') page(); BOARD.draw(force); }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]'); if (t && !t.disabled && ACT[t.dataset.act]) { if (t.tagName !== 'INPUT') ACT[t.dataset.act](t); return; }
    const tb = e.target.closest('[data-tab]'); if (tb) return setTab(tb.dataset.tab);
    const sp = e.target.closest('[data-speed]'); if (sp) return setSpeed(+sp.dataset.speed);
    const bm = e.target.closest('[data-bm]'); if (bm) { if (U.boardModeClick) return U.boardModeClick(bm.dataset.bm); U.design = 'main'; if (U.fillDesigns) U.fillDesigns(); return setBoardMode(bm.dataset.bm); }
    const ph = e.target.closest('[data-pick]'); if (ph) { document.querySelectorAll('#photoHot div').forEach(d => d.classList.remove('sel')); ph.classList.add('sel'); return pick(ph.dataset.pick, null, 'chip'); }
    if (e.target.id === 'modal') closeModal();
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'priceIn') {
      const S = SE.S; S.price = +e.target.value; const uc = SE.unitCost(), sh = SE.marketShares()[0];
      $('priceOut').textContent = fm(S.price); $('marginOut').textContent = pct(1 - uc / S.price); $('marginOut').className = 'mono ' + (S.price > uc ? 'a' : 'r');
      $('shareOut').textContent = 'Projected share now: ' + pct(sh.share, 1) + ' → about ' + num(Math.min(SE.capacity(), SE.demandUnits() * sh.share)) + ' chips/month = ' + fm(Math.min(SE.capacity(), SE.demandUnits() * sh.share) * (S.price - uc)) + ' gross profit';
    }
    if (e.target.dataset.qty) U.qty[e.target.dataset.qty] = +e.target.value;
  });
  document.addEventListener('keydown', (e) => {
    // typing in any text box (incl. the AI teacher's textarea): Space / 1 / 2 / 3 are letters, not game shortcuts
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
    if (e.key === 'Escape') { if ($('modal').classList.contains('on')) closeModal(); else if (U.sel) ACT.deselect(); }
    if (!U.running) return;
    if (e.code === 'Space') { e.preventDefault(); setSpeed(U.speed ? 0 : (U.lastSpeed || 1)); }
    if (['1', '2', '3'].includes(e.key)) { setSpeed(+e.key); U.lastSpeed = +e.key; }
  });

  /* ---------------------------------------------------------------- game loop */
  const DAY_MS = { 1: 900, 2: 220, 3: 60 };
  let acc = 0, prev = performance.now();
  function loop(now) {
    const dt = Math.min(250, now - prev); prev = now;
    if (U.running && SE.S && !SE.S.over && U.speed && !$('modal').classList.contains('on')) {
      acc += dt; let n = 0;
      while (acc >= DAY_MS[U.speed] && n < 8) { acc -= DAY_MS[U.speed]; SE.tick(); n++; }
      if (n) {
        hud();
        const busy = document.activeElement && /INPUT|SELECT/.test(document.activeElement.tagName) || document.querySelector(':active');
        if (U.tab !== 'board' && !(U.STATIC && U.STATIC[U.tab]) && now - U.lastPage > 700 && !busy && !(now - (U.userScroll || 0) < 1500)) page();
        if (now - U.lastSide > 700 && !busy) side();
        BOARD.draw();
      }
      if (SE.S.over) { setSpeed(0); modal(`<h2 class="r">Bankrupt</h2><p>${esc(SE.S.company)} ran out of money in ${SE.fmtDate()}. Lessons: research costs money up front; keep enough cash for salaries while you wait for the market.</p><div class="row-actions"><button class="btn" data-act="loadMenu">Load a save</button><button class="btn cyan" data-act="restart">Start again</button></div>`); }
    } else acc = 0;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  U.refresh = refresh; U.pIndustryWorld = pIndustry; U.CREDITS = CREDITS;
  U.ACT = ACT; U.side = side; U.page = page; U.hud = hud; U.setBoardMode = setBoardMode;
  U.h = { esc, fm, num, pct, tag, modal, closeModal, toast, chart, setTab };
  return U;
})();
