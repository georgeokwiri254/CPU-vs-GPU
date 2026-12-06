/* ============================================================================
 * SILICON EMPIRE - 🏭 AI Factory tab (loaded after quantumui.js; reuses its .qstat/.qtl styles)
 *  Factory: megawatts, racks, tokens and money. Models: open weights vs closed API.
 *  Accelerate: the co-design research chain and the GTC keynote timeline.
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc, fm, pct } = H;
  U.aSub = U.aSub || 'factory';
  const st = document.createElement('style');
  st.textContent = `.aifrack{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin:10px 0}
.aifrack .c{border:1px solid #1f3a2c;border-radius:10px;padding:10px;background:#07100b}.aifrack .c.lock{opacity:.45}.aifrack .c.new{border-color:var(--acid);box-shadow:0 0 12px rgba(182,255,0,.18)}
.aifrack h4{margin:0 0 4px;font-size:14px}.aifrack .r{display:flex;justify-content:space-between;font-size:12px;color:var(--muted)}
.aiffloor{display:flex;flex-wrap:wrap;gap:3px;padding:10px;border:1px solid #1d2a38;border-radius:10px;background:#05080c;margin:8px 0;min-height:40px}
.aiffloor i{width:10px;height:22px;border-radius:2px;background:#16212c;display:block}.aiffloor i.on{background:linear-gradient(180deg,#b6ff00,#2f7a48);box-shadow:0 0 6px rgba(182,255,0,.4)}
.aiffloor i.old{background:linear-gradient(180deg,#ffc940,#7a5a10)}`;
  document.head.appendChild(st);
  const stat = (k, v, c) => `<div><em>${k}</em><b class="${c || ''}">${v}</b></div>`;
  const big = (n) => n >= 1e18 ? (n / 1e18).toFixed(1) + ' quintillion' : n >= 1e15 ? (n / 1e15).toFixed(1) + ' quadrillion' : n >= 1e12 ? (n / 1e12).toFixed(1) + ' trillion' : n >= 1e9 ? (n / 1e9).toFixed(1) + ' billion' : n >= 1e6 ? (n / 1e6).toFixed(1) + ' million' : Math.round(n).toLocaleString('en-US');

  function locked() {
    return `<p class="lead">You have no AI factory yet. Research <b>AI factory (data-center scale computing)</b> on the 🔬 R&amp;D tab (category AI factory). It opens in 2016 and needs the <b>AI accelerator (TPU)</b> research.</p>
      <div class="qwhy">An AI factory is a data center that turns electricity into <b>tokens</b>, the pieces of words AI models read and write. You build megawatts of power and cooling, fill them with AI racks, and sell tokens. Racks built with <b>your own</b> AI chips (🧠 AI accelerator or 🔗 AI superchip lines) cost 45% less, because you do not pay NVIDIA's margin.</div>`;
  }

  function factory() {
    const S = SE.S, A = SE.aif(), y = SE.yearFrac(); if (!SE.aifOpen()) return locked();
    const f = SE.aifForecast(), own = SE.aifOwnLine(), free = SE.aifFreeMW(), used = SE.aifUsedMW();
    const top = `${U.aifCeoBox ? U.aifCeoBox() : ''}<div class="qstat" data-aif="stats">${stat('Site power', Math.round(A.mw).toLocaleString('en-US') + ' MW', 'c')}${stat('Racks use', used.toFixed(1) + ' MW', 'm')}${stat('Free power', free.toFixed(1) + ' MW', free > 0 ? 'a' : 'r')}${stat('Tokens / second', big(f.tps), 'c sm')}${stat('Price / million tokens', (f.price >= 0.01 ? '$' + (f.price >= 0.01 ? f.price.toFixed(3) : f.price.toPrecision(3)) : '$' + f.price.toPrecision(3)), 'g')}${stat('Utilisation', pct(f.util, 0), f.util > 0.95 ? 'a' : 'm')}${stat('Revenue / month', fm(f.rev), 'a')}${stat('Profit / month', fm(f.profit), f.profit >= 0 ? 'a' : 'r')}${(() => { const h = S.hist[S.hist.length - 1]; return h && h.rev > 0 ? stat('Share of company revenue', pct((h.aifRev || 0) / h.rev, 1), 'g') : ''; })()}</div>
      <p class="muted">Token sales are company revenue: they go into cash, profit and tax every month, and show as their own line in 📑 Finance ("AI factory token sales").</p>
      <p class="muted">World AI token market ${Math.floor(y)}: <b>${fm(SE.aifMarketYear())}</b>/year ${y > 2026 ? '<span class="tag est">EST</span>' : '<span class="tag real">REAL est.</span>'}. You can win up to <b>${pct(SE.aifShareCap(), 0)}</b> of it (more with closed API models). Demand for you: <b>${fm(f.demand)}</b>/month; your racks can make <b>${fm(f.cap)}</b>/month of tokens.
      ${f.cap > f.demand * 1.05 ? ' <b class="g">Capacity is higher than demand:</b> train a paid API model (🧠 Models) to win more customers before buying more racks.' : f.cap > 0 ? ' <b class="a">Demand is higher than capacity:</b> more racks will sell.' : ''}</p>
      <p class="muted">Running costs: electricity ${fm(f.power)} + upkeep ${fm(f.upkeep)} a month. Old racks earn less every time a better rack generation lowers the token price.</p>`;
    // floor plan: one bar per rack (max 300 drawn)
    const ids = Object.keys(A.racks), fr = SE.aifFrontier();
    let bars = ''; ids.forEach(id => { const r = SE.aifRack(id); for (let i = 0; i < Math.min(A.racks[id], 300); i++) bars += `<i class="${r.eff * 4 < fr ? 'on old' : 'on'}" title="${esc(r.name)}"></i>`; });
    const empty = Math.min(120, Math.floor(free / 0.135)); for (let i = 0; i < empty; i++) bars += '<i></i>';
    const build = `<h3 data-aif="power">⚡ Power &amp; buildings</h3><div class="toolbar">${[10, 100, 1000].map(mw => `<button class="btn acid" data-act="aifMW" data-v="${mw}">+${mw >= 1000 ? '1 GW' : mw + ' MW'} (${fm(SE.aifShellCost(mw))})</button>`).join('')}</div>
      <p class="muted">Land, substation, building and liquid-cooling plant: about $10M per megawatt ${SE.aifDone('aif_dsx') ? '(−20% with Omniverse DSX digital twins)' : ''}. Jensen Huang at GTC Washington: a 1 GW AI factory holds about 8,000 Vera Rubin racks.</p>
      <div class="aiffloor" data-aif="floor" title="Green = racks, gold = outdated racks, dark = empty power">${bars || '<span class="muted">Empty site.</span>'}</div>`;
    const chip = own ? `<p class="qwhy">Racks are built with <b>your ${esc(own.name)}</b> chips: 45% cheaper, and ${SE.aifChipQ() >= 1 ? 'faster' : 'slower'} than NVIDIA's by ×${SE.aifChipQ().toFixed(2)} (your chip vs the best rival). Better chips make better racks.</p>`
      : `<p class="qwhy">You have no AI chip line, so racks are bought from NVIDIA at full price. Launch a 🧠 AI accelerator or 🔗 AI superchip on the 🚀 Products tab to build racks with your own chips for 45% less.</p>`;
    const racks = `<h3>🗄️ Rack generations</h3>${chip}<div class="aifrack">${SE.AIF_RACKS.filter(r => r.y < y + 3).map(r => {
      const open = SE.aifRackOpen(r), n = A.racks[r.id] || 0, mwr = r.kw / 1000, monthRev = mwr * SE.AIF_TPS_H100 * r.eff * SE.aifResearchMult() * (own ? SE.aifChipQ() : 1) * 2.628e6 * 0.85 / 1e6 * f.price;
      const ec = SE.aifRackEcon ? SE.aifRackEcon(r) : null;
      return `<div class="c ${open ? (r.eff === fr ? 'new' : '') : 'lock'}" data-aif="rack:${r.id}">${U.aifRackPhoto ? U.aifRackPhoto(r.id, true) : ''}<h4>${esc(r.name)} ${r.est ? '<span class="tag est">EST</span>' : '<span class="tag real">REAL</span>'}</h4>
        <div class="r"><span>${open ? 'Available' : '🔒 ' + Math.floor(r.y)}</span><span>${r.kw} kW / rack</span></div>
        <div class="r"><span>Tokens per MW vs H100</span><b>×${(r.eff * SE.aifResearchMult()).toFixed(r.eff < 1 ? 2 : 0)}</b></div>
        <div class="r"><span>Rack price</span><b>${fm(SE.aifRackCost(r))}</b></div><div class="r"><span>Earns / month (full use)</span><b class="a">${fm(monthRev)}</b></div>
        ${ec && open ? `<div class="r"><span>Keeps / month after power &amp; upkeep</span><b class="${ec.net > 0 ? 'a' : 'r'}">${fm(ec.net)}</b></div><div class="r"><span>Pays back in</span><b>${ec.net > 0 ? ec.payback.toFixed(1) + ' months' : '<span class="r">never: obsolete</span>'}</b></div>` : ''}<div class="r"><span>You own</span><b>${n}</b></div><small class="muted">${esc(r.real)}</small>
        <div class="toolbar">${open ? [1, 10, 100].map(k => `<button class="btn sm acid" data-act="aifRack" data-id="${r.id}" data-v="${k}">+${k}</button>`).join('') : ''}${n ? `<button class="btn sm red" data-act="aifRetire" data-id="${r.id}" data-v="${Math.min(n, 10)}">Retire ${Math.min(n, 10)}</button>` : ''}</div></div>`;
    }).join('')}</div>`;
    const hist = A.hist.slice(-6).reverse();
    const tbl = hist.length ? `<h3>📒 Last months</h3><table class="t"><tr><th>Month</th><th>Power</th><th>Tokens</th><th>Revenue</th><th>Profit</th><th>Use</th></tr>${hist.map(h => `<tr><td class="mono">${SE.fmtDate(h.d)}</td><td class="n">${Math.round(h.mw)} MW</td><td class="n">${big(h.tok || 0)}</td><td class="n">${fm(h.rev)}</td><td class="n ${h.profit >= 0 ? 'a' : 'r'}">${fm(h.profit)}</td><td class="n">${pct(h.util, 0)}</td></tr>`).join('')}</table>` : '';
    return (U.aifHero ? U.aifHero('factory') : '') + top + build + racks + tbl;
  }

  function models() {
    const A = SE.aif(), y = SE.yearFrac(); if (!SE.aifOpen()) return locked();
    const tr = A.training, m = tr && SE.AIF_MODELS.find(x => x.id === tr.id);
    const now = tr ? `<div class="panel"><b>Training: ${esc(m.name)}</b> (${tr.open ? 'open weights' : 'paid API'}) · ${Math.ceil(tr.left)} days left<div class="bar"><i style="width:${(1 - tr.left / tr.total) * 100}%"></i></div></div>` : '';
    const choose = `<div class="grid2"><div class="panel" data-aif="open"><h3>🔓 Open weights</h3><p>Publish the trained weights for free (like Llama, DeepSeek, Qwen, gpt-oss, NVIDIA Nemotron). Developers everywhere build on it and tune it for <b>your chips</b>.</p><p class="a">Effect now: chip demand +${pct(Math.min(0.25, SE.aifModelBoost(true)), 1)}, research +${pct(Math.min(0.1, SE.aifModelBoost(true) * 0.3), 1)}.</p></div>
      <div class="panel" data-aif="closed"><h3>🔒 Closed API</h3><p>Keep the weights secret and sell answers through your AI factories (like GPT, Claude, Gemini). Customers come to <b>your</b> token cloud.</p><p class="a">Effect now: you can win up to ${pct(SE.aifShareCap(), 0)} of the token market (12% with no models).</p></div></div>
      <p class="muted">🏋️ Training research: days ×${SE.aifTrainSpeed ? SE.aifTrainSpeed().toFixed(2) : 1}, cost ×${SE.aifTrainCostMult ? SE.aifTrainCostMult().toFixed(2) : 1}, new models ×${SE.aifModelQuality ? SE.aifModelQuality().toFixed(2) : 1} stronger (projects on 🚀 Accelerate). A model's effect halves every year as better models appear, so keep releasing. Training costs half as much once you own at least 50 MW of AI factory.</p>`;
    const opts = `<table class="t"><tr><th>Model</th><th>From</th><th>Training</th><th>Open: chip demand</th><th>Closed: token share</th><th></th></tr>${SE.AIF_MODELS.map(x => `<tr data-aif="model:${x.id}" class="${y < x.y ? 'muted' : ''}"><td><b>${esc(x.name)}</b></td><td class="mono">${x.y}</td><td class="n">${fm(SE.aifTrainCost(x))} · ${SE.aifTrainDays ? SE.aifTrainDays(x) : x.days} d</td><td class="n">+${pct(x.open, 0)}</td><td class="n">+${pct(x.w, 0)}</td><td>${y >= x.y && !tr ? `<button class="btn sm acid" data-act="aifTrain" data-id="${x.id}" data-v="1">🔓 Open</button> <button class="btn sm magenta" data-act="aifTrain" data-id="${x.id}" data-v="0">🔒 API</button>` : y < x.y ? '🔒' : ''}</td></tr>`).join('')}</table>`;
    const mine = A.models.length ? `<h3>Your models</h3><table class="t"><tr><th>Name</th><th>Released</th><th>Kind</th><th>Effect left</th></tr>${A.models.slice().reverse().map(x => `<tr><td><b>${esc(x.name)}</b></td><td class="mono">${SE.fmtDate(x.d)}</td><td>${x.open ? '🔓 open weights' : '🔒 API'}</td><td class="n">${pct(x.w * Math.pow(0.5, Math.max(0, y - x.y)), 1)}</td></tr>`).join('')}</table>` : '';
    const real = `<h3>Open models in the real world <span class="tag real">REAL</span></h3><div class="qtl">${SE.AIF_HIST.filter(e => /open|Llama|DeepSeek|GPT-2|gpt-oss/i.test(e.t)).map(e => `<div class="e ${e.y > y ? 'lock' : ''}"><b class="c">${Math.floor(e.y)}</b> <b>${esc(e.t)}</b><div class="muted">${esc(e.b)}</div></div>`).join('')}</div>`;
    return (U.aifHero ? U.aifHero('models') : '') + (U.aifModelsBox ? U.aifModelsBox() : '') + now + choose + opts + mine + real;
  }

  function accel() {
    const y = SE.yearFrac(), list = SE.RESEARCH.filter(r => r.cat === 'AI factory');
    const st = (r) => { const s = SE.S.research[r.id] || {}; return s.state === 'done' ? '<b class="a">✅ done</b>' : SE.S.active.some(a => a.id === r.id) ? '<b class="c">⏳ running</b>' : r.year > y ? '🔒 ' + r.year : '<span class="muted">open on 🔬 R&amp;D</span>'; };
    return (U.aifHero ? U.aifHero('accel') : '') + `<p class="lead">NVIDIA's message at GTC Washington (Oct 2025): Moore's law is slowing, so speed now comes from <b>extreme co-design</b>: CPU, GPU, memory, switches, networking, power and software designed together as one AI factory. Scale up (NVLink: one rack = one giant GPU), scale out (Spectrum-X Ethernet), scale across (Spectrum-XGS between sites). Each project below raises your factory's tokens per megawatt. Total now: <b class="a">×${SE.aifResearchMult().toFixed(2)}</b>.</p>
      <table class="t"><tr><th>Project</th><th>Year</th><th>Gain</th><th>Status</th></tr>${list.map(r => `<tr data-aif="r:${r.id}"><td><b>${esc(r.name)}</b><div class="muted">${esc(r.principle)}</div></td><td class="mono">${r.year}</td><td>${esc(r.gain)}</td><td>${st(r)}</td></tr>`).join('')}</table>
      <h3>Timeline: from DGX-1 to Feynman</h3><div class="qtl">${SE.AIF_HIST.map((e, hi) => `<div data-aif="h:${hi}" class="e ${e.est ? 'est' : ''} ${e.y > y + 0.01 ? 'lock' : ''}"><b class="${e.est ? 'g' : 'c'}">${Math.floor(e.y)}</b> ${e.est ? '<span class="tag est">ROADMAP</span>' : ''} <b>${esc(e.t)}</b><div class="muted">${esc(e.b)}</div></div>`).join('')}</div>`;
  }

  function pAif() {
    const subs = [['factory', '🏭 Factory'], ['models', '🧠 Models'], ['accel', '🚀 Accelerate'], ['rent', '🤝 Rentals']];
    return `<h2>AI Factory <em>electricity in, tokens out</em></h2><div class="toolbar"><div class="seg">${subs.map(s => `<button data-act="aSub" data-v="${s[0]}" class="${U.aSub === s[0] ? 'on' : ''}">${s[1]}</button>`).join('')}</div><button class="btn" data-tab="assemble">🛠️ Assembly lab</button></div>
      ${(U.aSub === 'rent' && U.aifRentPage ? U.aifRentPage : ({ factory, models, accel })[U.aSub] || factory)()}`;
  }
  U.PAGES.aifactory = pAif;
  if (U.HELP) U.HELP.aifactory = ['Build megawatts of power, fill them with AI racks and sell tokens. Racks built with your own AI chips cost 45% less.', 'Train models: open weights boost demand for your chips; a closed API wins more of the token market.', 'Accelerate: co-design research (NVLink, Spectrum-X, Dynamo, BlueField-4, Rubin CPX, photonics) raises tokens per megawatt.'];
  const show = (w) => { if (w) H.toast(w, 'bad'); U.refresh(true); };
  Object.assign(U.ACT, {
    aSub: (el) => { U.aSub = el.dataset.v; U.page(); },
    aifMW: (el) => show(SE.aifBuildMW(+el.dataset.v)),
    aifRack: (el) => show(SE.aifBuyRacks(el.dataset.id, +el.dataset.v)),
    aifRetire: (el) => show(SE.aifRetire(el.dataset.id, +el.dataset.v)),
    aifTrain: (el) => show(SE.aifTrain(el.dataset.id, el.dataset.v === '1'))
  });
  (function () {
    const tabs = document.getElementById('tabs'), views = document.getElementById('view-roadmap');
    if (tabs && !tabs.querySelector('[data-tab="aifactory"]')) { const b = document.createElement('button'); b.dataset.tab = 'aifactory'; b.innerHTML = '<i>🏭</i><small>AI Factory</small>'; tabs.insertBefore(b, tabs.querySelector('[data-tab="industry"]')); }
    if (views && !document.getElementById('view-aifactory')) { const v = document.createElement('div'); v.id = 'view-aifactory'; v.className = 'view page'; views.parentNode.insertBefore(v, views); }
  })();
})();
