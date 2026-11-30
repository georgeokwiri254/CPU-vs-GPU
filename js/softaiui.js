/* ============================================================================
 * SILICON EMPIRE - 💾 Software & AI tab + "How this page works" help on every page
 *  (loaded after prodboard.js)
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc, fm, num, pct } = H;
  U.swSub = U.swSub || 'timeline'; U.swTrack = U.swTrack || 'all'; U.swMode = U.swMode || 'beginner';
  const TRACK = { sw: ['💾', 'Software', 'c'], ai: ['🤖', 'AI', 'm'], data: ['🗄️', 'Data', 'a'] };

  function card(e, i) {
    const open = SE.swUnlocked(e), tr = TRACK[e.k], on = U.sel && U.sel.id === 'f_sw:' + i;
    if (!open) return `<div class="opcard locked"><div class="ph"><img src="${e.img}" alt="" loading="lazy"><span class="obadge buy">🔒 ${e.y}</span></div><div class="in"><b>${esc(e.t)}</b><small>${tr[0]} ${tr[1]} · arrives in ${e.y}</small></div></div>`;
    return `<div class="opcard sw ${on ? 'on' : ''}" data-act="opsSel" data-id="f_sw:${i}"><div class="ph"><img src="${e.img}" alt="" loading="lazy"><span class="obadge ${e.k === 'ai' ? 'buy' : e.k === 'data' ? 'own' : 'part'}">${tr[0]} ${e.y}</span></div><div class="in"><b>${esc(e.t)}</b><small class="swtxt">${esc(U.swMode === 'expert' ? e.x : e.b)}</small>${e.use ? `<div class="swuse"><em>USE CASE</em> ${esc(e.use)}</div>` : ''}</div></div>`;
  }
  function timeline() {
    const list = SE.SWHIST.map((e, i) => ({ e, i })).filter(z => U.swTrack === 'all' || z.e.k === U.swTrack);
    const now = list.filter(z => SE.swUnlocked(z.e)).length;
    return `<div class="toolbar"><div class="seg">${[['all', '🌐 All'], ['sw', '💾 Software'], ['ai', '🤖 AI'], ['data', '🗄️ Data science & engineering']].map(t => `<button data-act="swTrack" data-v="${t[0]}" class="${U.swTrack === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</div>
      <div class="seg">${[['beginner', '🎓 Beginner'], ['expert', '🔬 Expert']].map(t => `<button data-act="swMode" data-v="${t[0]}" class="${U.swMode === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</div><span class="stat">Unlocked <b class="c">${now} / ${list.length}</b> by ${SE.year()}</span></div>
      <div class="opgrid swgrid">${list.map(z => card(z.e, z.i)).join('')}</div>`;
  }
  function pipeline() {
    const steps = [['📥', 'Collect', 'Sensors, apps, sales, logs', 'Kafka, APIs, IoT'], ['🗄️', 'Store', 'Data warehouse or data lake', 'SQL databases, Snowflake, S3, Hadoop'], ['🧹', 'Clean & transform', 'Fix errors, join tables (ETL / ELT)', 'Spark, dbt, Airflow'], ['📊', 'Analyse', 'Statistics, dashboards, experiments', 'Python, pandas, R, BI tools'], ['🤖', 'Model', 'Machine learning / deep learning', 'scikit-learn, PyTorch, TensorFlow'], ['🚀', 'Deploy & monitor', 'Serve predictions, watch for drift', 'MLOps, Kubernetes, GPUs']];
    return `<p class="lead"><b class="a">Data engineers</b> build the pipes that collect, store and clean data; <b class="m">data scientists</b> analyse it and build models; <b class="c">ML engineers</b> put the models into products. Every step runs on chips: CPUs for databases and pipelines, GPUs and TPUs for training, and ever more for inference.</p>
      <div class="chain2">${steps.map((s, i) => `<div class="cnode own"><i>${s[0]}</i><b>${i + 1} · ${s[1]}</b><small>${s[2]}</small><small class="c">${s[3]}</small></div>${i < steps.length - 1 ? '<i>➜</i>' : ''}`).join('')}</div>
      <h3>Real use cases</h3><div class="opgrid">${[['🏦', 'Banking', 'Fraud detection in milliseconds on every card payment; credit scoring.', 'img/sw_datacenter.jpg'], ['🛒', 'Retail', 'Recommendations ("customers also bought"), demand forecasting, dynamic pricing.', 'img/sw_iphone.jpg'], ['🏥', 'Health', 'Reading X-rays and scans, drug discovery, protein structures (AlphaFold).', 'img/sw_hinton.jpg'], ['🚗', 'Transport', 'Self-driving perception, route planning (A* from Shakey), airline pricing (SABRE).', 'img/sw_shakey.jpg'], ['🏭', 'Chip making', 'Yield analytics, defect classification from wafer images, AI chip floorplanning.', 'img/waferdies.jpg'], ['💬', 'Language', 'Translation, search, assistants and coding tools built on Transformers.', 'img/sw_dgx.jpg']]
        .map(u => `<div class="opcard"><div class="ph"><img src="${u[3]}" alt="" loading="lazy"></div><div class="in"><b>${u[0]} ${u[1]}</b><small class="swtxt">${u[2]}</small></div></div>`).join('')}</div>`;
  }
  function companies() {
    const y = SE.yearFrac(), S = SE.S, soft = SE.COMPANIES.filter(c => /Software|cloud|Cloud|AI|Data|data|Search|Social|E-commerce/.test(c.role));
    return `<h3>Software, cloud, data & AI companies <span class="tag real">REAL</span></h3><p class="muted">They appear on the 📈 Stocks tab on their real IPO dates (later prices are SIM). Buying their shares is how you invest in the software side.</p>
      <table class="t"><tr><th>Company</th><th>Business</th><th>Founded</th><th>IPO</th><th>Status in ${SE.year()}</th></tr>${soft.map(c => { const st = S.stocks[c.id] || {}; return `<tr><td><b>${esc(c.name)}</b> <small class="muted">${esc(c.tk)}</small></td><td class="muted">${esc(c.role)}</td><td class="mono">${c.founded}</td><td class="mono">${String(c.ipo).slice(0, 10)}</td><td>${st.px ? `<span class="a">listed · $${st.px.toFixed(2)}</span>` : c.founded <= y ? '<span class="g">private</span>' : '<span class="muted">not founded</span>'}</td></tr>`; }).join('')}</table>
      <h3>AI labs (private)</h3><table class="t">${SE.AI_LABS.map(l => `<tr><td><b>${esc(l[0])}</b></td><td class="mono">${l[1]}</td><td class="muted">${l[1] <= y ? esc(l[2]) : '🔒 founded ' + l[1]}</td></tr>`).join('')}</table>`;
  }
  function yours() {
    const S = SE.S, segs = ['tools', 'eda', 'ai', 'cloud'].map(SE.seg).filter(Boolean);
    return `<p class="lead">Chips sell when software runs well on them. Your software-side businesses also help your chips (synergies). Your engineers' software research level: <b class="c">${S.fab.software || 0}</b>.</p>
      <div class="opgrid">${segs.map(s => { const mine = SE.subs().filter(x => x.seg === s.id), open = SE.segOpen(s) || S.mode === 'alt', l = mine[0] && (mine[0].hist[mine[0].hist.length - 1] || {});
        return `<div class="opcard ${open ? '' : 'locked'}" ${mine[0] ? '' : `data-act="swStart" data-seg="${s.id}"`}><div class="ph"><img src="${{ tools: 'img/sw_unix.jpg', eda: 'img/die4004.jpg', ai: 'img/sw_dgx.jpg', cloud: 'img/sw_datacenter.jpg' }[s.id]}" alt="" loading="lazy">${mine[0] ? '<span class="obadge own">OWN</span>' : open ? '<span class="obadge part">START</span>' : `<span class="obadge buy">🔒 ${s.from}</span>`}</div><div class="in"><b>${s.icon} ${esc(s.name)}</b><small class="swtxt">${mine[0] ? esc(mine[0].name) + ' · level ' + mine[0].lvl + ' · ' + fm(l.rev || 0) + '/mo revenue' : esc(s.synTxt)}</small><small class="muted">${esc(s.real)}</small></div></div>`; }).join('')}</div>${U.softTeams ? U.softTeams() : ''}`;
  }
  function pSoftware() {
    const SUBS = [['timeline', '🕰️', 'Timeline: Turing → AI'], ['data', '🗄️', 'Data science & engineering'], ['companies', '🏢', 'Companies & AI labs'], ['yours', '💼', 'Your software & AI']];
    const body = ({ timeline, data: pipeline, companies, yours }[U.swSub] || timeline)();
    return `<h2>Software &amp; <em>AI evolution</em></h2><div class="subnav">${SUBS.map(x => `<button class="${x[0] === U.swSub ? 'on' : ''}" data-act="swSub" data-v="${x[0]}"><i>${x[1]}</i>${x[2]}</button>`).join('')}</div>${body}`;
  }
  U.PAGES.software = pSoftware;

  // right panel: one timeline entry
  const baseCard = U.extraCard;
  U.extraCard = function (id) {
    if (!id || !id.startsWith('f_sw:')) return baseCard ? baseCard(id) : '';
    const e = SE.SWHIST[+id.slice(5)]; if (!e) return ''; const tr = TRACK[e.k];
    return `<div class="side-h"><h3 class="${tr[2]}">${tr[0]} ${e.y} · ${esc(e.t)}</h3><button class="btn sm" data-act="deselect">✕</button></div>
      <figure class="hero ${tr[2]}"><img src="${e.img}" alt=""><figcaption>${esc(e.cap)} · Wikimedia Commons (see Roadmap → Credits)</figcaption></figure>
      <div class="sec"><h4>🎓 Beginner</h4>${esc(e.b)}</div><div class="sec"><h4>🔬 Expert</h4>${esc(e.x)}</div>
      ${e.use ? `<div class="sec"><h4>Real use case</h4>${esc(e.use)}</div>` : ''}${e.chip ? `<div class="sec"><h4>What it meant for chip makers</h4><div class="a">${esc(e.chip)}</div></div>` : ''}`;
  };
  Object.assign(U.ACT, {
    swSub: (el) => { U.swSub = el.dataset.v; U.page(); }, swTrack: (el) => { U.swTrack = el.dataset.v; U.page(); }, swMode: (el) => { U.swMode = el.dataset.v; U.page(); },
    swStart: (el) => { const s = SE.seg(el.dataset.seg); if (!s || !(SE.segOpen(s) || SE.S.mode === 'alt')) return; U.subForm.seg = s.id; U.subForm.cap = SE.minSubCapital(s); H.setTab('group'); }
  });
  // tab button + view
  (function () {
    const tabs = document.getElementById('tabs'), views = document.getElementById('view-roadmap');
    if (tabs && !tabs.querySelector('[data-tab="software"]')) { const b = document.createElement('button'); b.dataset.tab = 'software'; b.innerHTML = '<i>💾</i><small>Software</small>'; tabs.insertBefore(b, tabs.querySelector('[data-tab="industry"]')); }
    if (views && !document.getElementById('view-software')) { const v = document.createElement('div'); v.id = 'view-software'; v.className = 'view page'; views.parentNode.insertBefore(v, views); }
  })();

  /* ---------------------------------------------------------------- "How this page works" help on every page */
  const HELP = {
    research: ['Research uses money and RP (knowledge from your engineers each day). Pick a project card and its funding (Lean, Normal or Crash). Each project has a success chance; failures return part of the RP.', 'Finished CPU research waits for a tape-out (click the CPU on the board). Research also upgrades every product line when you release a new generation (Products tab).', 'Lab level sets how many projects run at once.'],
    bench: ['Every chip runs the same four test programs in a simplified engineering model. Score 100 = Intel 4004.', 'Your original chipset and every product line are listed with the real rival chips of the year.', 'Run the benchmark to record your score; the bars compare everyone at a glance.'],
    company: ['Your original chipset business: price, production on/off, wafer capacity, sales and profit.', 'The price slider shows the projected market share and profit before you commit.', 'Unit cost = wafer cost ÷ good dies + package & test + memory chips: your fabs, plants and suppliers (Industry tab) change these inputs.'],
    products: ['Launch chips for new markets as research unlocks them, then refresh them with new generations.', 'Each card shows quality, brand, price and overall ratings and your rank. Click a product name for the full comparison, a market-share pie chart and the reasons behind it.', '"Switch to" makes a product your flagship and retires the old chipset. Customize each product\'s board on the Board tab (🧩 Board view).'],
    exec: ['Hire a CEO, CMO and CTO. Each gives reasoned advice; with "Act" power they carry it out within a budget.', 'The CEO now also invests in other industries and funds growing subsidiaries; the CMO sets value prices and brand budgets; the CTO handles research, retooling and board upgrades.'],
    talent: ['Your engineers: skill, specialty, morale and pay. More and better engineers make more RP per day.', 'Design centers open automatically as the team grows (Industry → Chip design).'],
    finance: ['Monthly profit and loss, cash flow, taxes (real US corporate rate of the year) and company value.', 'Watch runway: months of cash left at today\'s burn.'],
    group: ['Start subsidiaries in other parts of the chip industry. Each has its own cash, CEO and profit, and helps the parent with synergies (cheaper wafers, memory, packaging, more demand, faster research).', 'Inject capital, pay dividends, expand capacity or sell them.'],
    events: ['Every news item, filterable by category, good/bad, year and text.'],
    market: ['Buy and sell shares of real chip, software and AI companies; they list on their real IPO dates. Prices after the IPO are SIM.', '1% brokerage per trade. The CEO can manage a portfolio for you (Leaders tab).'],
    industry: ['Your operations: wafer fabs, assembly & test plants, design centers, memory, raw materials and equipment. Every card has a real photo; click it for details on the right.', 'Backward integration: make your own materials or tools to save the supplier\'s margin. Global competitors: Capitalism-Lab-style ratings and market-share pie charts with the reasons.'],
    software: ['The story of software, AI and data from Alan Turing (1936) to today\'s AI agents, with real photos.', 'Filter by track, switch between Beginner and Expert explanations, and click a card for the full story, a real use case and what it meant for chip makers. Future entries unlock on their real year.'],
    roadmap: ['The eras of computing and the game\'s development phases, plus the photo credits.']
  };
  U.HELP = HELP;
  let hidden = {}; try { hidden = JSON.parse(localStorage.getItem('se_help') || '{}'); } catch (e) { }
  U.afterPage = function (v) {
    const tab = U.tab, h = HELP[tab]; if (!v || !h || tab === 'board') return;
    const box = document.createElement('details'); box.className = 'helpbox'; if (hidden[tab] === false || (hidden[tab] == null && !window.matchMedia('(max-width: 900px)').matches)) box.open = true;   // phones: closed until you open it
    box.innerHTML = '<summary>❓ How this page works</summary><ul>' + h.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
    box.addEventListener('toggle', () => { hidden[tab] = !box.open; try { localStorage.setItem('se_help', JSON.stringify(hidden)); } catch (e) { } });
    const h2 = v.querySelector('h2'); if (h2 && h2.parentNode === v) h2.after(box); else v.prepend(box);
  };
})();
if (window.UI && UI.CREDITS) UI.CREDITS.push('DDR4 RAM module - ElooKoN, CC BY-SA 4.0', 'Samsung 980 PRO NVMe SSD - D-Kuru, CC BY-SA 4.0', 'CPU cooler components - smial, Free Art License', 'PCIe x16 connection - D-Kuru, CC BY-SA 3.0 AT', 'CMOS battery - Kent Madsen, CC BY-SA 2.0', 'LGA 1700 socket - Jacek Halicki, CC BY-SA 4.0', 'Arduino Uno - oomlout, CC BY-SA 2.0', 'Huawei Y6 phone board - Raimond Spekking, CC BY-SA 4.0', 'Supermicro dual Opteron board - smial, Free Art License', 'SO-DIMM slot - D-Kuru, CC BY-SA 3.0 AT', 'BIOS chip MXIC 25L6406E - Siarhei Besarab, CC BY-SA 4.0', 'Framework Laptop 13 board - Ogidya, CC BY 4.0', 'Alan Turing statue - DeFacto, CC BY-SA 4.0', 'Mark I Perceptron - US Navy / National Museum of the U.S. Navy, public domain', 'Colossus - public domain', 'Ken Thompson and Dennis Ritchie - public domain', 'FORTRAN punched card - NYU, public domain', 'Xerox Alto - The wub, CC BY-SA 4.0', 'Deep Blue - James the photographer, CC BY 2.0', 'IBM Watson - Atomic Taco, CC BY-SA 2.0', 'First web server - Coolcaesar, CC BY-SA 3.0', 'Google servers - Wesley Nitsckie, CC BY-SA 2.0', 'Geoffrey Hinton - Arthur Petron, CC BY-SA 4.0', 'Apple II - Rama & Musée Bolo, CC BY-SA 2.0 FR', 'First iPhone - ArnoldReinhold, CC BY-SA 4.0', 'NVIDIA DGX Spark - Daniel Lu, CC BY-SA 4.0', 'John McCarthy - Tom Varco, CC BY-SA 3.0', 'Peter Hart and Shakey - Dicklyon, CC BY-SA 4.0');
