/* ============================================================================
 * SILICON EMPIRE - 🧩 Ecosystem tab (loaded after aifactoryui.js; reuses .qstat/.qtl/.aifrack)
 *  CUDA & developers · Partners · GPU generations · Manufacturing · Videos
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc, fm, pct } = H;
  U.eSub = U.eSub || 'eco';
  const st = document.createElement('style');
  st.textContent = `.ecoflow{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:10px 0}.ecoflow b{border:1px solid #1f3a2c;border-radius:8px;padding:6px 10px;background:#07100b}.ecoflow i{color:var(--muted);font-style:normal}
.ecobar{height:10px;border-radius:5px;background:#16212c;overflow:hidden;margin:4px 0 10px}.ecobar i{display:block;height:100%;background:linear-gradient(90deg,#2f7a48,#b6ff00)}
.fabsteps{counter-reset:fs;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;margin:10px 0}.fabsteps div{border:1px solid #1d2a38;border-radius:10px;padding:8px 10px;background:#05080c;font-size:13px}
.fabsteps div b:before{counter-increment:fs;content:counter(fs) ". ";color:var(--acid)}
.aifrack .c.mine{border-color:var(--acid)}`;
  document.head.appendChild(st);
  const stat = (k, v, c) => `<div><em>${k}</em><b class="${c || ''}">${v}</b></div>`;
  const big = (n) => n >= 1e9 ? (n / 1e9).toFixed(2) + ' billion' : n >= 1e6 ? (n / 1e6).toFixed(2) + ' million' : n >= 1e3 ? (n / 1e3).toFixed(1) + ' thousand' : Math.round(n).toLocaleString('en-US');
  const rname = (id) => (SE.RESEARCH.find(r => r.id === id) || { name: id }).name;
  const rstate = (id) => { const s = SE.S.research[id] || {}, r = SE.RESEARCH.find(x => x.id === id); return s.state === 'done' ? '<b class="a">✅ done</b>' : SE.S.active.some(a => a.id === id) ? '<b class="c">⏳ running</b>' : r && r.year > SE.yearFrac() ? '🔒 ' + r.year : '<span class="muted">open on 🔬 R&amp;D</span>'; };

  function eco() {
    const S = SE.S;
    if (!SE.ecoOpen()) return `<p class="lead">No software ecosystem yet. Research <b>${esc(rname('cuda'))}</b> on the 🔬 R&amp;D tab (category Ecosystem, from 2007; needs GPU computing).</p>
      <div class="qwhy">Jensen Huang (Lex Fridman #494): putting CUDA on every GeForce card raised the chip's cost by about 50% when NVIDIA's gross margin was 35%. It "consumed all of the company's gross profit dollars", the company fell to about $1.5 billion in value, and it took a decade to recover. But it created an <b>install base</b> of hundreds of millions of GPUs, and "install base defines an architecture": developers write software for the chips people already have, so customers keep buying them.</div>`;
    const E = SE.eco(), moat = SE.ecoMoat(), tgt = SE.ecoDevTarget(), pen = SE.cudaPenalty(), libs = SE.ecoLibs();
    const top = `<div class="qstat">${stat('Install base (chips in use)', big(E.base), 'c sm')}${stat('Developers', big(E.devs), 'a sm')}${stat('Developers heading to', big(tgt), 'm sm')}${stat('Libraries', libs.toLocaleString('en-US'), 'c')}${stat('Moat', Math.round(moat * 100) + ' / 100', moat > 0.5 ? 'a' : 'm')}${stat('Extra GPU cost (CUDA)', pen ? '+' + pct(pen, 0) : 'none', pen ? 'r' : 'a')}</div>
      <div class="ecobar"><i style="width:${moat * 100}%"></i></div>
      <div class="ecoflow"><b data-eco="flow:sold">🎮 Chips sold</b><i>→</i><b data-eco="flow:base">📦 Install base</b><i>→</i><b data-eco="flow:devs">👩‍💻 Developers</b><i>→</i><b data-eco="flow:libs">📚 Libraries &amp; apps</b><i>→</i><b data-eco="flow:moat">🏰 Moat → more customers</b><i>↺</i></div><p class="muted">👆 Tap any box, card or row on this tab: a photo and a plain explanation open in the Lab overview panel on the right.</p>
      <p class="muted">The moat lifts demand for your AI accelerators and superchips by up to +25%, GPUs +15%, server and workstation CPUs +5-6%, and research by up to +5%. AI-chip features (Tensor Cores, FP8, FP4...) are different: rivals ship them in their real year, so they do not add demand, but <b>missing</b> one costs demand. Now: AI chips <b class="a">×${SE.ecoAppeal('tpu').toFixed(2)}</b>, GPUs <b class="a">×${SE.ecoAppeal('gpu').toFixed(2)}</b>, data-center CPUs <b class="a">×${SE.ecoAppeal('dc').toFixed(2)}</b> (moat + AI-chip research + partners).</p>`;
    const ms = SE.ecoMissing('tpu').concat(SE.ecoMissing('gpu').filter(k => k === 'rtcore'));
    const miss = ms.length ? `<div class="qwhy"><b class="r">Missing features rivals already ship:</b> ${ms.map(k => esc(rname(k))).join(', ')}. Research them on 🔬 R&amp;D (category AI chips) to stop losing customers.</div>` : '';
    const choice = miss + `<h3>⚖️ The CUDA bet</h3><div class="grid2"><div class="panel ${E.all ? 'on' : ''}" data-eco="flow:bet"><h3>🎮 CUDA on every GPU ${E.all ? '<span class="tag real">ON</span>' : ''}</h3><p>What NVIDIA did. Gaming GPUs and consoles cost more to make (+30% at first, falling 4 points a year to +5%), but every card sold grows the install base.</p>${E.all ? '' : '<button class="btn acid" data-act="ecoAll" data-v="1">Switch to every GPU</button>'}</div>
      <div class="panel ${E.all ? '' : 'on'}" data-eco="flow:bet"><h3>🏢 Pro cards only ${E.all ? '' : '<span class="tag real">ON</span>'}</h3><p>Cheaper gaming chips, but only AI accelerators and superchips count toward the install base, so developers come slowly.</p>${E.all ? '<button class="btn" data-act="ecoAll" data-v="0">Switch to pro only</button>' : ''}</div></div>`;
    const chain = ['cuda', 'cudnn', 'cudax', 'culitho', 'openmodels', 'agents'];
    const tbl = `<h3>📚 Software research</h3><table class="t"><tr><th>Project</th><th>Year</th><th>Gain</th><th>Status</th></tr>${chain.map(id => { const r = SE.RESEARCH.find(x => x.id === id); return `<tr data-eco="r:${id}"><td><b>${esc(r.name)}</b><div class="muted">${esc(r.principle)}</div></td><td class="mono">${r.year}</td><td>${esc(r.gain)}</td><td>${rstate(id)}</td></tr>`; }).join('')}</table>`;
    const h = E.hist.slice(-8).reverse();
    const hist = h.length ? `<h3>📒 Last months</h3><table class="t"><tr><th>Month</th><th>Install base</th><th>Developers</th><th>Moat</th></tr>${h.map(x => `<tr><td class="mono">${SE.fmtDate(x.d)}</td><td class="n">${big(x.base)}</td><td class="n">${big(x.devs)}</td><td class="n">${Math.round(x.moat * 100)}</td></tr>`).join('')}</table>` : '';
    return top + choice + tbl + hist;
  }

  function partners() {
    const E = SE.eco(), y = SE.yearFrac(), inc = SE.partnerIncome();
    const cards = SE.PARTNERS.map(p => {
      const has = !!E.partners[p.id], open = SE.partnerOpen(p), need = p.req.filter(r => !(SE.S.research[r] && SE.S.research[r].state === 'done'));
      return `<div class="c ${has ? 'mine' : open ? '' : 'lock'}" data-eco="p:${p.id}"><h4>${p.icon} ${esc(p.name)}</h4><div class="r"><span>${esc(p.who)}</span><span>from ${p.from}</span></div>
        <p style="margin:6px 0">${esc(p.what)}</p><small class="muted">${esc(p.real)}</small>
        <div class="r"><span>Signing cost</span><b>${fm(SE.partnerCost(p))}</b></div>
        ${need.length && y >= p.from ? `<div class="r"><span>Needs</span><b class="r">${need.map(rname).map(esc).join(', ')}</b></div>` : ''}
        <div class="toolbar">${has ? `<b class="a">🤝 Partner since ${SE.fmtDate(E.partners[p.id].d)}</b> <button class="btn sm red" data-act="ecoEnd" data-id="${p.id}">End</button>` : open ? `<button class="btn sm acid" data-act="ecoSign" data-id="${p.id}">Sign</button>` : '🔒'}</div></div>`;
    }).join('');
    return `<p class="lead">Jensen Huang's rule (Dwarkesh, 2026): "do as much as necessary and as little as possible" and partner for everything else. NVIDIA designs chips and whole racks but does not own a fab, a memory plant or a rack factory. Partners give cheaper wafers, memory and packaging, more customers, or licence income. Partner names and dates are REAL; the size of each effect is SIM.</p>
      ${inc ? `<p class="a">Partner income now: <b>${fm(inc)}</b> a month (shown as revenue).</p>` : ''}<div class="aifrack">${cards}</div>`;
  }

  function gens() {
    const y = SE.yearFrac(), mx = 336;
    const rows = SE.NV_GENS.map((g, gi) => `<tr data-eco="g:${gi}" class="${g[0] > y + 0.01 ? 'muted' : ''}"><td class="mono">${g[0]}</td><td><b>${esc(g[1])}</b> ${g[6] ? '<span class="tag est">ANNOUNCED</span>' : '<span class="tag real">REAL</span>'}</td><td>${esc(g[2])}</td><td>${esc(g[3])}</td><td class="n">${g[4] ? g[4] + ' B<div style="margin:3px 0 0 auto;width:90px;height:6px;border-radius:3px;background:#16212c"><span style="display:block;height:6px;border-radius:3px;background:#b6ff00;width:' + Math.max(2, g[4] / mx * 100).toFixed(1) + '%"></span></div>' : '?'}</td><td>${esc(g[5])}</td></tr>`).join('');
    const ai = ['tensorcore', 'rtcore', 'fp8', 'cowosl', 'fp4', 'hbm4', 'lpu', 'hotliquid', 'feynman', 'bspd', 'highna'];
    const tbl = `<h3>🧠 Your AI-chip and process research</h3><table class="t"><tr><th>Project</th><th>Year</th><th>Gain</th><th>Status</th></tr>${ai.map(id => { const r = SE.RESEARCH.find(x => x.id === id); return `<tr data-eco="r:${id}"><td><b>${esc(r.name)}</b><div class="muted">${esc(r.principle)}</div></td><td class="mono">${r.year}</td><td>${esc(r.gain)}</td><td>${rstate(id)}</td></tr>`; }).join('')}</table>`;
    return `<p class="lead">NVIDIA's data-center GPU generations, one roughly every two years and, since Blackwell, one a year ("big leaps, every single year"). Transistor counts grew about 500x in 20 years, but Jensen says most of the speed-up now comes from co-design: new number formats (FP8, FP4), Tensor Cores, NVLink racks and software. Hopper → Blackwell was "30x to 50x" for AI inference with only about 2.6x more transistors.</p>
      <table class="t"><tr><th>Year</th><th>Architecture</th><th>Flagship</th><th>Process</th><th>Transistors</th><th>What was new</th></tr>${rows}</table>${tbl}`;
  }

  function fab() {
    return `<p class="lead">How a chip is made (Branch Education, "How are microchips made?"): a 300 mm wafer goes through about <b>940 steps</b> over <b>3 months</b>, with about <b>80 masks</b> and <b>17 metal layers</b>. One fab runs about 435 tools and makes about 50,000 wafers a month. A bare wafer costs about $100; finished, about $100,000.</p>
      <div class="fabsteps">${SE.FAB_STEPS.map((s, si) => `<div data-eco="f:${si}"><b>${esc(s[0])}</b><div class="muted">${esc(s[1])}</div></div>`).join('')}</div>
      <h3>🔦 EUV lithography</h3><p>Only ASML makes EUV machines. A laser hits about 50,000 tiny tin droplets a second; each becomes a plasma that glows at 13.5 nm. That light is absorbed by air and glass, so it travels in a vacuum and is bounced by the flattest mirrors ever made. A machine costs about $200M (High-NA about $380M) and is shipped in about 40 containers. In this game: <b>${esc(rname('euv7'))}</b> (2019) and <b>${esc(rname('highna'))}</b> (2026).</p>
      <h3>⛓️ The bottlenecks Jensen talks about</h3><ul><li><b>CoWoS packaging</b>: the GPU and its HBM sit on one silicon interposer. In 2023-24 there was not enough of it; NVIDIA "doubled, doubled, doubled" capacity with TSMC. → partner card <i>Advanced-packaging capacity</i>.</li>
      <li><b>HBM memory</b>: stacks of DRAM joined by through-silicon vias. Made by SK hynix, Micron and Samsung. → research <i>HBM4</i>, partner <i>SK hynix</i>.</li>
      <li><b>Power</b>: "You can't create an industry without energy". AI factories are measured in gigawatts; about $20-30B per GW today. → 🏭 AI Factory tab.</li>
      <li>"None of the bottlenecks last longer than a couple of years, two, three years": if demand is clear, suppliers build capacity.</li></ul>
      <p class="muted">See the wafer-to-rack steps hands-on in the <button class="btn sm" data-tab="assemble">🛠️ Assembly lab</button>.</p>`;
  }

  function videos() {
    return `<p class="lead">The sources used for this tab. Open them to watch or read; YouTube's <b>CC</b> button shows subtitles and "Show transcript" shows the spoken text.</p>
      <table class="t"><tr><th>Video / transcript</th><th>By</th><th>What the game took from it</th></tr>${SE.NV_VIDEOS.map(v => `<tr><td><a href="${esc(v[2])}" target="_blank" rel="noopener">${esc(v[0])}</a></td><td>${esc(v[1])}</td><td class="muted">${esc(v[3])}</td></tr>`).join('')}</table>`;
  }

  function pEco() {
    const subs = [['eco', '🧩 CUDA & developers'], ['partners', '🤝 Partners'], ['gens', '🧬 Chip generations'], ['fab', '🏭 Manufacturing'], ['videos', '🎬 Videos']];
    return `<h2>Ecosystem <em>chips, software and partners</em></h2><div class="toolbar"><div class="seg">${subs.map(s => `<button data-act="eSub" data-v="${s[0]}" class="${U.eSub === s[0] ? 'on' : ''}">${s[1]}</button>`).join('')}</div></div>
      ${({ eco, partners, gens, fab, videos })[U.eSub]()}`;
  }
  U.PAGES.ecosys = pEco;
  if (U.HELP) U.HELP.ecosys = ['CUDA & developers: chips sold build an install base, which attracts developers, whose software makes customers buy your chips again (the moat).', 'Partners: sign real partners (TSMC, SK hynix, clouds, AI labs, ODMs) for cheaper parts, more demand or licence income.', 'Chip generations and Manufacturing: the real NVIDIA GPU line-up and how a wafer becomes an AI rack.'];
  const show = (w) => { if (w) H.toast(w, 'bad'); U.refresh(true); };
  Object.assign(U.ACT, {
    eSub: (el) => { U.eSub = el.dataset.v; U.ecoSel = ''; U.page(); U.side(); },
    ecoAll: (el) => show(SE.setCudaAll(el.dataset.v === '1')),
    ecoSign: (el) => show(SE.signPartner(el.dataset.id)),
    ecoEnd: (el) => show(SE.endPartner(el.dataset.id))
  });
  (function () {
    const tabs = document.getElementById('tabs'), views = document.getElementById('view-roadmap');
    if (tabs && !tabs.querySelector('[data-tab="ecosys"]')) { const b = document.createElement('button'); b.dataset.tab = 'ecosys'; b.innerHTML = '<i>🧩</i><small>Ecosystem</small>'; tabs.insertBefore(b, tabs.querySelector('[data-tab="industry"]')); }
    if (views && !document.getElementById('view-ecosys')) { const v = document.createElement('div'); v.id = 'view-ecosys'; v.className = 'view page'; views.parentNode.insertBefore(v, views); }
  })();
})();
