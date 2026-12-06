/* ============================================================================
 * SILICON EMPIRE - 🏭 AI Factory: the CEO panel (U.aifCeoBox) and the right-hand
 *  LAB OVERVIEW explanations. Click any tile, rack card, model, research row or timeline
 *  entry (data-aif="...") to read what it is, an everyday comparison, live numbers and a
 *  quick check. Loaded after nvstackside.js (uses U.LAB helpers) and wraps U.sideFor.
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc, fm, pct } = H, L = U.LAB; if (!L) return;
  const { PH, fig, sec, chk } = L, box = (t, tag, ph, body) => L.box(t, tag, ph, body, 'aifSel');
  const st = document.createElement('style');
  st.textContent = `#view-aifactory [data-aif]{cursor:pointer}#view-aifactory [data-aif]:hover{outline:1px solid rgba(182,255,0,.45)}#view-aifactory .eco-on{outline:2px solid var(--acid)!important;box-shadow:0 0 16px rgba(182,255,0,.25)}
.aifceo{border:1px solid rgba(182,255,0,.4);border-radius:12px;padding:10px 12px;margin:0 0 12px;background:rgba(182,255,0,.04)}.aifceo h3{margin:0 0 6px}.aifceo .plan div{margin:4px 0;font-size:13px}.aifceo .plan small{display:block;color:var(--muted)}
.aifceo .log{max-height:160px;overflow:auto;font-size:12px;color:var(--muted)}
.aifph{height:120px;margin:-10px -10px 8px;border-radius:10px 10px 0 0;overflow:hidden;background:#000}.aifph img{width:100%;height:100%;object-fit:cover;object-position:center 30%;display:block;opacity:.9}.aifrack .c.lock .aifph img{filter:grayscale(.7)}
.aifhero{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 12px}.aifhero figure{margin:0;position:relative;height:130px;border-radius:10px;overflow:hidden;border:1px solid rgba(0,229,255,.3);background:#000}.aifhero img{width:100%;height:100%;object-fit:cover;object-position:center 35%;display:block}.aifhero figcaption{position:absolute;left:0;right:0;bottom:0;padding:4px 8px;font-size:11px;background:linear-gradient(transparent,rgba(0,0,0,.85));color:#dfe}
@media (max-width:760px){.aifhero{grid-template-columns:1fr 1fr}.aifhero figure:nth-child(3){display:none}.aifhero figure{height:100px}}`;
  document.head.appendChild(st);
  const live = (h) => `<div class="sec live">${h}</div>`;
  const big = (n) => n >= 1e18 ? (n / 1e18).toFixed(1) + ' quintillion' : n >= 1e15 ? (n / 1e15).toFixed(1) + ' quadrillion' : n >= 1e12 ? (n / 1e12).toFixed(1) + ' trillion' : n >= 1e9 ? (n / 1e9).toFixed(1) + ' billion' : n >= 1e6 ? (n / 1e6).toFixed(1) + ' million' : Math.round(n).toLocaleString('en-US');


  /* ---------------------------------------------------------- real photos (Wikimedia Commons; credits in the Roadmap tab) */
  const AF = {
    dgx1: ['img/af_dgx1.jpg', 'NVIDIA DGX-1 systems in a rack with storage and 100 Gb switches (Qdrddr, CC BY-SA 4.0)'],
    hpc: ['img/af_hpc.jpg', 'A computing cluster: servers joined by copper and optical cables (G. Rocher / Ifremer, CC BY 4.0)'],
    h100: ['img/af_h100.jpg', 'NVIDIA H100 cards with NVLink bridges (Geekerwan, CC BY 3.0)'],
    nvl72: ['img/af_nvl72.jpg', 'An NVIDIA GB200 NVL72 rack at Computex 2024, next to its heat exchanger (Geekerwan, CC BY 3.0)'],
    rack: ['img/af_gb200rack.jpg', 'A GB200 NVL72 rack: switch trays at the top, compute trays below (Pokiiri, CC BY-SA 4.0)'],
    tray: ['img/af_gb200tray.jpg', 'Inside a GB200 compute tray: copper cold plates and water hoses on every chip (Geekerwan, CC BY 3.0)'],
    google: ['img/af_google.jpg', 'Google data center, The Dalles, Oregon (Visitor7, CC BY-SA 3.0)'],
    roof: ['img/af_roof.jpg', 'Data-center roof with cooling towers and backup generators (Rsparks3, CC0)'],
    cooling: ['img/af_cooling.jpg', 'A data-center cooling tower, Mesa, Arizona (Rsparks3, CC0)']
  };
  U.AF_PH = AF;
  // a photo for each rack generation; future racks use a stand-in (clearly labelled)
  U.aifRackPh = (id) => /^(p100|v100)$/.test(id) ? AF.dgx1 : id === 'a100' ? AF.hpc : id === 'h100' ? AF.h100 : /^(gb200|gb300)$/.test(id) ? AF.nvl72 : id === 'vr144' ? [AF.tray[0], 'Stand-in photo: a GB200 tray. Vera Rubin trays are cableless and 100% liquid-cooled in the same way'] : [AF.rack[0], 'Stand-in photo (GB200 NVL72): future racks are EST, no photo exists yet'];
  U.aifRackPhoto = (id) => { const p = U.aifRackPh(id); return `<div class="aifph"><img src="${p[0]}" alt="" loading="lazy" title="${esc(p[1])}"></div>`; };
  U.aifHero = (page) => {
    const set = { factory: [AF.google, AF.roof, AF.nvl72], models: [AF.hpc, PH.transformer, AF.h100], accel: [AF.tray, PH.interposer, AF.rack] }[page] || [];
    return `<div class="aifhero">${set.map(p => `<figure><img src="${p[0]}" alt="" loading="lazy"><figcaption>${esc(p[1])}</figcaption></figure>`).join('')}</div>`;
  };

  /* ---------------------------------------------------------- who trains models (Models page) */
  U.aifModelsBox = function () {
    const S = SE.S, C = SE.aifCeo(), b = SE.aifModelBoss(), plan = SE.aifModelPlan(), log = C.log.filter(l => /model|weights/i.test(l.t)).slice(0, 8);
    const ROLE = { cto: '🛠️ CTO', ceo: '👔 CEO' };
    const who = !b.role ? '<b class="r">No CTO or CEO yet.</b> Hire one on the 👔 Leaders tab and they will choose and train models.' : b.acts ? `<b class="a">${ROLE[b.role]} ${esc(b.x.name)}</b> decides and trains models every month${b.role === 'ceo' ? ' (no CTO with power to act, so the CEO does it)' : ''}.` : `<b class="g">${ROLE[b.role]} ${esc(b.x.name)}</b> can only advise: the choice appears as advice. Give power to act on the 👔 Leaders tab, or press <i>Train it now</i>.`;
    const pl = plan.length ? plan.map(p => `<div>🧠 <b>${esc(p.title)}</b> · ${fm(p.cost)}<small>${esc(p.why)}</small></div>`).join('') : `<div class="muted">${SE.aif().training ? 'A model is training now.' : 'No model needed this month (or none fits the budget of 3-7% of spare cash).'}</div>`;
    return `<div class="aifceo" data-aif="models"><h3>🧪 Executives train AI models ${C.models === false ? '<span class="tag est">OFF</span>' : '<span class="tag real">ON</span>'}</h3><p style="margin:4px 0">${who}</p>
      <div class="toolbar"><button class="btn sm ${C.models === false ? 'acid' : ''}" data-act="aifModelsOn" data-v="${C.models === false ? 1 : 0}">${C.models === false ? 'Turn on' : 'Turn off (I choose models)'}</button>${b.role && plan.length ? '<button class="btn sm gold" data-act="aifModelRun">▶ Train it now</button>' : ''}</div>
      <h4 style="margin:8px 0 2px">Choice this month</h4><div class="plan">${pl}</div>
      ${log.length ? `<details><summary class="muted">Past model decisions (${log.length})</summary><div class="log">${log.map(l => `<div><span class="mono">${SE.fmtDate(l.d)}</span> ${esc(ROLE[l.role] || '')} <b>${esc(l.t)}</b> · ${esc(l.r)}</div>`).join('')}</div></details>` : ''}
      <p class="muted" style="font-size:12px;margin:6px 0 0">Rules: a paid (closed) model when racks sit idle because our market share is the limit; an open-weights model at most once a year when we sell our own AI chips; refresh the paid model when the old ones have faded. A CTO with a high technology skill spends a little more (3-7% of spare cash).</p></div>`;
  };

  /* ---------------------------------------------------------- CEO panel on the Factory page */
  U.aifCeoBox = function () {
    const S = SE.S, C = SE.aifCeo(), ceo = S.execs && S.execs.ceo, plan = SE.aifCeoPlan();
    const who = !ceo ? '<b class="r">No CEO yet.</b> Hire one on the 👔 Leaders tab to run the AI factory.' : ceo.power === 'act' ? `<b class="a">👔 ${esc(ceo.name)}</b> runs the factory every month (power to act).` : `<b class="g">👔 ${esc(ceo.name)}</b> can only advise: the plan below is shown as advice. Give the CEO power to act on the 👔 Leaders tab, or press <i>Run the plan now</i>.`;
    const pl = plan.length ? plan.map(p => `<div>${p.k === 'retire' ? '🗑️' : p.k === 'buy' ? '🗄️' : p.k === 'build' ? '⚡' : p.k === 'train' ? '🧠' : 'ℹ️'} <b>${esc(p.title)}</b>${p.cost ? ' · ' + fm(p.cost) : ''}<small>${esc(p.why)}</small></div>`).join('') : '<div class="muted">Nothing to do: supply matches demand and every rack earns its keep.</div>';
    const log = C.log.length ? `<details><summary class="muted">Last decisions (${C.log.length})</summary><div class="log">${C.log.slice(0, 12).map(l => `<div><span class="mono">${SE.fmtDate(l.d)}</span> <b>${esc(l.t)}</b> · ${esc(l.r)}</div>`).join('')}</div></details>` : '';
    return `<div class="aifceo" data-aif="ceo"><h3>👔 CEO manages the AI factory ${C.on ? '<span class="tag real">ON</span>' : '<span class="tag est">OFF</span>'}</h3><p style="margin:4px 0">${who}</p>
      <div class="toolbar"><button class="btn sm ${C.on ? '' : 'acid'}" data-act="aifCeoOn" data-v="${C.on ? 0 : 1}">${C.on ? 'Turn off (I decide)' : 'Turn on'}</button>
      <span class="muted">Budget a month:</span>${[0.05, 0.1, 0.2, 0.5].map(v => `<button class="btn sm ${Math.abs(C.pct - v) < 1e-6 ? 'acid' : ''}" data-act="aifCeoPct" data-v="${v}">${v * 100}%</button>`).join('')}<span class="muted">of spare cash (${fm(SE.spareCash() * C.pct)})</span>
      ${ceo && plan.some(p => p.k !== 'note') ? '<button class="btn sm gold" data-act="aifCeoRun">▶ Run the plan now</button>' : ''}</div>
      <h4 style="margin:8px 0 2px">Plan for this month</h4><div class="plan">${pl}</div>${log}
      <p class="muted" style="font-size:12px;margin:6px 0 0">Rules: retire racks that cost more than they earn; buy the best-value rack only if it pays back within ${SE.AIF_CEO_PAYBACK} months; build megawatts (with racks) only within ${SE.AIF_CEO_PAYBACK_BUILD} months; train a paid model when capacity is idle, an open one to sell our own AI chips.</p></div>`;
  };


  /* ---------------------------------------------------------- 🤝 Rentals page: AI labs rent our racks */
  const tenant = (lab) => SE.AI_TENANTS.find(t => t[0] === lab) || [lab, 0, 0, '', ''];
  const labLogo = (lab) => { const t = tenant(lab); return t[3] ? `<img src="img/logo_${t[3]}.png" alt="" style="height:18px;vertical-align:middle;background:#fff;border-radius:3px;padding:1px 3px;margin-right:6px" onerror="this.remove()">` : '🧪 '; };
  U.aifRentPage = function () {
    if (!SE.aifOpen()) return '<p class="lead">Research the AI factory first.</p>';
    const A = SE.aif(), S = SE.S, f = SE.aifForecast(), ceo = S.execs && S.execs.ceo;
    A.offers = A.offers || []; A.leases = A.leases || [];
    const active = A.leases.filter(l => l.end > S.day), leasedRacks = active.reduce((a, l) => a + l.n, 0), total = Object.values(A.racks).reduce((a, n) => a + n, 0);
    const top = `<div class="qstat" data-aif="rentinfo"><div><em>Rent / month</em><b class="a">${fm(f.lease || 0)}</b></div><div><em>Racks rented out</em><b class="c">${leasedRacks.toLocaleString('en-US')} / ${total.toLocaleString('en-US')}</b></div><div><em>Contracts</em><b>${active.length}</b></div><div><em>Token sales / month</em><b class="g">${fm(f.tokenRev != null ? f.tokenRev : f.rev)}</b></div><div><em>Rent locked in (left)</em><b class="a">${fm(active.reduce((a, l) => a + l.n * l.rate * Math.max(0, (l.end - S.day) / 30.44), 0))}</b></div></div>`;
    const who = ceo && ceo.power === 'act' && SE.aifCeo().on ? `<p class="muted">👔 <b>${esc(ceo.name)}</b> accepts offers worth more than the tokens those racks would sell, every month. You can also accept or decline yourself.</p>` : `<p class="muted">You decide (give the CEO power to act on 👔 Leaders and the CEO will accept good offers for you).</p>`;
    const offers = A.offers.length ? `<div class="aifrack">${A.offers.map((o, i) => { const r = SE.aifRack(o.id), v = SE.aifRentCeoView(o), t = tenant(o.lab);
      return `<div class="c ${v.take ? 'new' : ''}" data-aif="offer:${i}">${U.aifRackPhoto(o.id)}<h4>${labLogo(o.lab)}${esc(o.lab)}</h4><div class="r"><span>Wants</span><b>${o.n.toLocaleString('en-US')} × ${esc(r.name)}</b></div><div class="r"><span>For</span><b>${o.months} months</b></div><div class="r"><span>Rent per rack / month</span><b class="a">${fm(o.rate)}</b></div><div class="r"><span>Per month / in total</span><b>${fm(o.rate * o.n)} / ${fm(o.rate * o.n * o.months)}</b></div>
        <p style="margin:6px 0;font-size:12px" class="${v.take ? 'a' : 'muted'}">👔 ${v.take ? 'CEO: take it.' : 'CEO: keep the racks.'} ${esc(v.why)}</p><div class="toolbar"><button class="btn sm acid" data-act="aifRentYes" data-v="${i}">Accept</button><button class="btn sm red" data-act="aifRentNo" data-v="${i}">Decline</button></div></div>`; }).join('')}</div>` : '<p class="muted">No offers right now. Labs send offers each month when you own racks that are not rented yet (newest generation first).</p>';
    const leases = active.length ? `<table class="t"><tr><th>Lab</th><th>Racks</th><th>Rent / month</th><th>Ends</th><th>Left to collect</th></tr>${active.map((l, i) => `<tr data-aif="lease:${A.leases.indexOf(l)}"><td>${labLogo(l.lab)}<b>${esc(l.lab)}</b></td><td>${l.n.toLocaleString('en-US')} × ${esc(SE.aifRack(l.id).name)}</td><td class="n">${fm(l.n * l.rate)}</td><td class="mono">${SE.fmtDate(l.end)}</td><td class="n">${fm(l.n * l.rate * Math.max(0, (l.end - S.day) / 30.44))}</td></tr>`).join('')}</table>` : '<p class="muted">No racks rented out.</p>';
    const real = `<h3>Real deals <span class="tag real">REAL</span></h3><div class="qtl">${[['2025-03', 'CoreWeave and OpenAI', 'Up to $11.9 billion over five years; expanded to about $22.4 billion by Sept 2025.'], ['2025-07', 'Oracle and OpenAI', 'More than $300 billion over five years for compute, starting 2027 (disclosed Sept 2025).'], ['2025-09', 'Nebius and Microsoft', '$17.4 billion over five years of GPU capacity.'], ['2025-09', 'CoreWeave and Meta', '$14.2 billion for GB300 capacity through 2031; expanded to about $21 billion in April 2026.']].map(d => `<div class="e"><b class="c">${d[0]}</b> <b>${esc(d[1])}</b><div class="muted">${esc(d[2])}</div></div>`).join('')}</div>`;
    return (U.aifHero ? `<div class="aifhero">${[U.AF_PH.hpc, U.AF_PH.nvl72, U.AF_PH.google].map(p => `<figure><img src="${p[0]}" alt="" loading="lazy"><figcaption>${esc(p[1])}</figcaption></figure>`).join('')}</div>` : '') + top +
      `<p class="lead">AI labs rent whole racks in your factory for 12 to 36 months, like OpenAI and Meta renting from CoreWeave or Oracle. The rent is <b>locked at signing</b>, so it does not fall when newer racks push the token price down; rented racks stop making tokens for you, and you still pay their power and upkeep.</p>${who}<h3>📨 Offers</h3>${offers}<h3>📄 Active contracts</h3>${leases}${real}`;
  };
  function offerCard(i) {
    const o = (SE.aif().offers || [])[+i]; if (!o) return null; const r = SE.aifRack(o.id), v = SE.aifRentValue(o), t = tenant(o.lab);
    return box(o.lab + ' wants to rent racks', '<span class="tag syn">offer</span>', U.aifRackPh(o.id),
      sec('Who', `<p>${esc(t[4] || '')}</p>`) +
      sec('Think of it like…', '<p class="like">renting out flats in a new building on a long lease: a fixed rent every month, even if new buildings next door later lower the going rate. The catch: while the flat is let, you cannot use it yourself.</p>') +
      live(`${o.n.toLocaleString('en-US')} × ${esc(r.name)} for ${o.months} months at ${fm(o.rate)} per rack a month = <b>${fm(o.rate * o.n)}</b>/month, ${fm(o.rate * o.n * o.months)} in total.<br>Selling tokens instead, each rack earns ${fm(v.e.rev)} today, about ${fm(v.tokenPerRack)}/month on average over the contract (token price falls as new racks arrive${v.tokenPerRack <= 0 ? '; and right now these racks would sit idle' : ''}).<br>${v.better ? '<b class="a">Renting is worth about ' + fm(v.gain) + ' more.</b>' : '<b class="r">Tokens are worth more: keep the racks.</b>'}`) +
      chk('Why does a lab accept a fixed rent that is higher than what the racks will earn later?', 'Because it needs guaranteed capacity NOW to train or serve its models, and it cannot wait or risk not getting GPUs. The owner takes less risk; the lab pays for certainty.'));
  }
  function leaseCard(i) {
    const l = (SE.aif().leases || [])[+i]; if (!l) return null; const r = SE.aifRack(l.id), t = tenant(l.lab);
    return box(l.lab + ' contract', '<span class="tag syn">contract</span>', U.aifRackPh(l.id), sec('Who', `<p>${esc(t[4] || '')}</p>`) +
      live(`${l.n.toLocaleString('en-US')} × ${esc(r.name)} · ${fm(l.n * l.rate)} a month · from ${SE.fmtDate(l.start)} to ${SE.fmtDate(l.end)}. When it ends the racks come back and make tokens for you (or can be rented again).`));
  }
  function rentInfoCard() {
    return box('Renting racks to AI labs', '<span class="tag real">REAL idea</span>', U.AF_PH.nvl72,
      sec('How it works', '<p>Companies like CoreWeave, Nebius and Oracle build GPU data centres and rent the capacity to AI labs on contracts of several years. The lab pays a fixed price for guaranteed capacity; the owner gets steady income that does not depend on the token price. In 2025 such contracts reached tens or hundreds of billions of dollars (CoreWeave and OpenAI about $22.4B, Oracle and OpenAI over $300B).</p>') +
      sec('Think of it like…', '<p class="like">a landlord choosing between a long lease (fixed, safe) and a holiday let (higher today, but prices change every season).</p>') +
      chk('The token price halves in two years. A 24-month lease pays 80% of today\'s token revenue. Is it a good deal?', 'Yes, if customers would otherwise use those racks: the average token revenue over the next two years would be well under 80% of today\'s, so the locked rent earns more.'));
  }

  /* ---------------------------------------------------------- right panel */
  const RACKPH = (id) => U.aifRackPh(id);
  function rackCard(id) {
    const r = SE.aifRack(id); if (!r) return null; const e = SE.aifRackEcon(r), A = SE.aif(), n = A.racks[id] || 0, open = SE.aifRackOpen(r);
    return box(r.name, r.est ? '<span class="tag est">EST</span>' : '<span class="tag real">REAL</span>', RACKPH(id),
      sec('What it is', `<p>${esc(r.real)}</p>`) +
      sec('Think of it like…', `<p class="like">a bakery oven: power and flour (electricity and data) go in, bread (tokens) comes out. A newer oven bakes far more bread from the same gas, so the price of bread falls and old ovens stop paying for their gas.</p><p class="muted"><b>Where the comparison breaks:</b> tokens are not all equal; a smarter model\'s tokens are worth more, and a factory can switch models overnight.</p>`) +
      live(open ? `One rack: <b>${r.kw} kW</b>, ×${(r.eff * SE.aifResearchMult()).toFixed(r.eff < 1 ? 2 : 0)} the tokens per MW of an H100 rack.<br>Earns <b>${fm(e.rev)}</b>/month at today's price, minus power ${fm(e.power)} and upkeep ${fm(e.upkeep)} = <b class="${e.net > 0 ? 'a' : 'r'}">${fm(e.net)}</b>.<br>Costs ${fm(e.cost)} → ${e.net > 0 ? 'pays back in <b>' + e.payback.toFixed(1) + ' months</b>' : '<b class="r">never pays back: obsolete, retire it</b>'}. You own <b>${n}</b>.` : `🔒 Available in ${Math.floor(r.y)}.`) +
      chk('Why does an old rack earn less every time a new generation appears, even though it still works perfectly?', 'Tokens are sold at a market price. When a new rack makes many more tokens from each megawatt, everyone\'s cost per token falls and so does the price. The old rack makes the same number of tokens, but each is worth less, while its electricity bill stays the same.'));
  }
  const RLIKE = { aif_core: 'a power station whose product is answers instead of electricity.', aif_nvlink: 'a motorway junction where every lane connects to every other lane at full speed, so 72 GPUs act like one.', aif_spectrumx: 'traffic lights that talk to each other, so a city of 100,000 cars never jams.', aif_dynamo: 'a restaurant where one cook reads all the orders (prefill) and others plate the dishes (decode).', aif_xgs: 'joining several factories in different towns into one production line.', aif_bf4: 'a receptionist who handles the post, security and phone so the experts can just work.', aif_cpo: 'replacing copper phone wires with light in glass fibres right next to the chip.', aif_cpx: 'a speed-reader who reads the whole book before the writer starts answering.', aif_dsx: 'a flight simulator for building a factory before pouring any concrete.', aif_nvq: 'a translator sitting between a quantum computer and a supercomputer.', aif_800v: 'raising the water pressure in a pipe so you need thinner pipes for the same flow.' };
  function resCard(id) {
    const r = SE.RESEARCH.find(x => x.id === id); if (!r) return null; const s = SE.S.research[id] || {};
    return box(r.name, /FUTURE/.test(r.name) || r.year > 2026 ? '<span class="tag est">EST</span>' : '<span class="tag real">' + r.year + '</span>', /photonic|optic|cpo/i.test(r.name) ? PH.interposer : /DSX|twin/i.test(r.name) ? PH.foxconn : PH.b200,
      sec('How it works', `<p>${esc(r.principle)}</p>`) + ((RLIKE[id] || (SE.TR_LIKE || {})[id]) ? sec('Think of it like…', `<p class="like">${esc(RLIKE[id] || SE.TR_LIKE[id])}</p>`) : '') + sec('In the game', `<p>${esc(r.gain)}</p>`) +
      live(`Status: <b>${s.state === 'done' ? '✅ done' : SE.S.active.some(a => a.id === id) ? '⏳ running' : esc(s.state || 'locked')}</b>. All AI-factory research together now gives ×${SE.aifResearchMult().toFixed(2)} tokens per MW.`));
  }
  function modelCard(id) {
    const m = SE.AIF_MODELS.find(x => x.id === id); if (!m) return null;
    return box(m.name, '<span class="tag est">SIM</span>', U.AF_PH.hpc,
      sec('What it is', `<p>A model is a huge table of numbers (weights) learned from data. ${esc(m.name)} needs ${SE.aifTrainDays(m)} days of training on your AI factory (${m.days} without the 🏋️ training research).</p>`) +
      live(`Training research so far: days ×${SE.aifTrainSpeed().toFixed(2)}, cost ×${SE.aifTrainCostMult().toFixed(2)}, new models ×${SE.aifModelQuality().toFixed(2)} stronger. Projects are on 🚀 Accelerate (lab: AI training).`) +
      sec('Think of it like…', `<p class="like">a cookbook written by reading millions of recipes. Publishing it free (open weights) makes everyone cook with your kitchen tools; keeping it secret (paid API) makes people come to your restaurant.</p>`) +
      live(`Training cost ${fm(SE.aifTrainCost(m))}${SE.aif().mw >= 50 ? ' (half price: you own 50+ MW of compute)' : ''}. Open weights: chip demand +${Math.round(m.open * 100)}%. Paid API: +${Math.round(m.w * 100)} points of token-market share. The effect halves every year.`) +
      chk('Your factory makes twice as many tokens as you can sell. Open or closed model?', 'Closed (paid API): your share of the token market is the limit, and a closed model brings more customers to your own cloud. Open models help when you want to sell more of your own AI chips.'));
  }
  function statsCard() {
    const f = SE.aifForecast(), A = SE.aif();
    return box('Factory numbers', '<span class="tag est">SIM</span>', U.AF_PH.google,
      sec('What the tiles mean', `<p><b>Site power</b>: megawatts of building, substation and cooling you own. <b>Racks use</b>: power the racks draw. <b>Tokens / second</b>: pieces of AI answers made each second. <b>Price / million tokens</b>: what customers pay; it falls as racks get better. <b>Utilisation</b>: share of your capacity customers actually buy.</p>`) +
      sec('Think of it like…', `<p class="like">a bakery: site power is the size of the shop, racks are ovens, tokens are loaves, utilisation is how many loaves sell before closing time.</p>`) +
      live(`Demand for you: <b>${fm(f.demand)}</b>/month; you can make <b>${fm(f.cap)}</b>/month. ${f.cap < f.demand ? '<b class="g">Customers are waiting</b>: more racks (and power) will sell.' : '<b class="a">Capacity is higher than demand</b>: win more customers with a paid model before buying racks.'} Profit ${fm(f.profit)}/month after power ${fm(f.power)} and upkeep ${fm(f.upkeep)}. Free power ${SE.aifFreeMW().toFixed(0)} MW of ${Math.round(A.mw)} MW.`) +
      chk('Your racks are 100% used and you have no free power. What two things must you buy to grow?', 'More megawatts (building, substation, cooling) and racks to fill them. Racks without power cannot run; power without racks earns nothing.'));
  }
  function powerCard() {
    return box('Power & buildings', '<span class="tag real">REAL idea</span>', U.AF_PH.roof,
      sec('What it is', `<p>An AI factory is limited by electricity, not floor space. Each megawatt needs land, a grid connection and substation, a building and a liquid-cooling plant. Jensen Huang (2026): energy is the real long-term limit, and "plumbers and electricians" are the hardest bottleneck. AI factories cost about $20-30 billion per gigawatt today.</p>`) +
      sec('Think of it like…', `<p class="like">renting a bigger kitchen: you pay for it whether or not the ovens are running, so you only build it when you know you will fill it.</p>`) +
      live(`Building costs ${fm(SE.aifShellCost(1))} per MW now${SE.aifDone('aif_dsx') ? ' (−20% with Omniverse DSX)' : ''}. Every built MW also costs upkeep each month, even when empty.`));
  }
  function ceoCard() {
    const C = SE.aifCeo(), best = SE.aifBestRack();
    return box('The CEO runs the AI factory', '<span class="tag syn">SIM rules</span>', U.AF_PH.nvl72,
      sec('How the CEO decides', `<ol><li><b>Retire</b> racks whose electricity and upkeep cost more than their tokens earn, or that sit on power a far better rack needs.</li><li><b>Buy</b> the rack with the best return on each dollar, only if it pays back within ${SE.AIF_CEO_PAYBACK} months, and only as many as customers want.</li><li><b>Build</b> megawatts when all power is used and customers still wait, if building plus racks pay back within ${SE.AIF_CEO_PAYBACK_BUILD} months.</li><li><b>Train</b> a paid model when racks sit idle, or an open model to sell more of our own AI chips.</li></ol>`) +
      sec('Think of it like…', `<p class="like">a farm manager: sell the old tractor when its repairs cost more than its harvest, buy a new one only if it pays for itself in two seasons, and rent more land only when the market wants more grain.</p>`) +
      live(`Budget: ${Math.round(C.pct * 100)}% of spare cash a month (${fm(SE.spareCash() * C.pct)}). ${best ? 'Best rack now: <b>' + esc(best.r.name) + '</b>, pays back in ' + best.payback.toFixed(1) + ' months.' : 'No rack pays back at today\'s price.'} Decisions are also judged on the 🧠 Decisions tab after 91 days.`) +
      chk('A rack costs $400M and keeps $20M a month after power and upkeep. Will the CEO buy it?', '$400M ÷ $20M = 20 months to pay back, inside the 24-month limit, so yes, if customers are waiting for tokens and the budget allows.'));
  }
  function modelsBossCard() {
    const b = SE.aifModelBoss();
    return box('Who trains the AI models', '<span class="tag syn">SIM rules</span>', U.AF_PH.h100,
      sec('How the choice is made', '<ol><li><b>Paid (closed) model</b> when racks sit idle: our share of the token market is the limit, and a closed model brings customers to our own cloud.</li><li><b>Open-weights model</b> about once a year when we sell our own AI chips: developers tune open models for the chips they run on.</li><li><b>Refresh</b> the paid model when older ones have faded (each halves every year).</li></ol><p>The CTO decides when hired with power to act, because choosing models is a technology decision; otherwise the CEO does. A higher technology skill means a bigger model budget (3-7% of spare cash).</p>') +
      sec('Think of it like…', '<p class="like">a publisher: sometimes you sell a bestseller in your own shop (paid API), sometimes you give a textbook away so every school uses your teaching kit (open weights).</p>') +
      live(b.role ? 'Decides now: <b>' + esc(b.role.toUpperCase() + ' ' + b.x.name) + '</b>' + (b.acts ? ' (acts monthly).' : ' (advises only).') : 'No CTO or CEO hired.') +
      chk('Racks are 100% busy and customers wait for tokens. Will the CTO train a paid model?', 'No: a paid model only brings more customers, and we cannot serve the ones we have. The CEO should build racks first; an open model is still useful if we sell our own AI chips.'));
  }
  function choiceCard(open) {
    return open ? modelCard((SE.AIF_MODELS.filter(m => SE.yearFrac() >= m.y).pop() || SE.AIF_MODELS[0]).id) : modelCard((SE.AIF_MODELS.filter(m => SE.yearFrac() >= m.y).pop() || SE.AIF_MODELS[0]).id);
  }
  function histCard(i) {
    const e = SE.AIF_HIST[+i]; if (!e) return null;
    return box(e.t, e.est ? '<span class="tag est">ROADMAP</span>' : '<span class="tag real">' + Math.floor(e.y) + '</span>', /DGX/.test(e.t) ? PH.dgx : /Llama|open|DeepSeek|GPT|gpt|Kimi/i.test(e.t) ? PH.transformer : PH.b200, sec('What happened', `<p>${esc(e.b)}</p>`));
  }
  function overview() {
    const sub = U.aSub || 'factory', f = SE.aifOpen() ? SE.aifForecast() : null;
    const T = { factory: ['AI Factory', U.AF_PH.google, 'Electricity goes in, tokens (pieces of AI answers) come out. Tap the CEO panel, the number tiles, power or any rack card to read how it works and what it earns.'], models: ['Models', U.AF_PH.hpc, 'Train models on your own factory. Tap the open or closed panel, or a model row, to see what each one does to your business.'], rent: ['Rentals', U.AF_PH.nvl72, 'AI labs rent whole racks for 12-36 months at a locked price. Tap an offer, a contract or the numbers to see whether renting beats selling tokens.'], accel: ['Accelerate', U.AF_PH.tray, 'Extreme co-design: each project raises tokens per megawatt. Tap a project or a timeline entry.'] }[sub] || ['AI Factory', PH.b200, ''];
    return `<div class="side-h"><h3 class="a">LAB OVERVIEW</h3></div><div class="ecoside">${fig(T[1])}<div class="sec"><b>${esc(T[0])}</b></div><div class="sec"><p>${esc(T[2])}</p></div>${live(f ? `Profit <b>${fm(f.profit)}</b>/month · demand ${fm(f.demand)} vs capacity ${fm(f.cap)} · CEO ${SE.aifCeo().on ? 'manages it' : 'is off'}` : 'Research <b>AI factory (data-center scale computing)</b> to open this business.')}</div>`;
  }
  U.aifSide = function () {
    const k = U.aifSel || '', i = k.indexOf(':'), kind = i < 0 ? k : k.slice(0, i), key = k.slice(i + 1);
    return (kind === 'rack' && rackCard(key)) || (kind === 'r' && resCard(key)) || (kind === 'model' && modelCard(key)) || (kind === 'h' && histCard(key)) ||
      (kind === 'stats' && statsCard()) || (kind === 'floor' && statsCard()) || (kind === 'power' && powerCard()) || (kind === 'offer' && offerCard(key)) || (kind === 'lease' && leaseCard(key)) || (kind === 'rentinfo' && rentInfoCard()) || (kind === 'ceo' && ceoCard()) || (kind === 'models' && modelsBossCard()) || (kind === 'open' && choiceCard(true)) || (kind === 'closed' && choiceCard(false)) || overview();
  };
  const baseSide = U.sideFor;
  U.sideFor = function () { return U.tab === 'aifactory' ? U.aifSide() : (baseSide ? baseSide() : null); };
  const mark = () => { document.querySelectorAll('#view-aifactory .eco-on').forEach(e => e.classList.remove('eco-on')); if (U.aifSel) { const el = document.querySelector(`#view-aifactory [data-aif="${U.aifSel}"]`); if (el) el.classList.add('eco-on'); } };
  const pick = (k) => { U.aifSel = k || ''; mark(); U.side(); const sd = document.getElementById('side'); if (sd) sd.scrollTop = 0; const sb = document.getElementById('sheetBtn'); if (k && sb && window.matchMedia('(max-width: 900px)').matches) { document.body.classList.add('sheet'); sb.textContent = '✕ Close'; } };
  const show = (w) => { if (w) H.toast(w, 'bad'); U.refresh(true); };
  Object.assign(U.ACT, {
    aifSel: (el) => pick(el.dataset.v),
    aifCeoOn: (el) => show(SE.setAifCeo('on', el.dataset.v === '1')),
    aifCeoPct: (el) => show(SE.setAifCeo('pct', +el.dataset.v)),
    aifModelsOn: (el) => show(SE.setAifCeo('models', el.dataset.v === '1')),
    aifModelRun: () => { const b = SE.aifModelBoss(), d = SE.aifModelRun(b.x ? b.x.name : 'CTO', b.role || 'cto'); H.toast(d.length ? d[0].title : 'No model to train right now.', d.length ? 'good' : 'bad'); U.refresh(true); },
    aifRentYes: (el) => show(SE.aifRentAccept(+el.dataset.v)),
    aifRentNo: (el) => show(SE.aifRentDecline(+el.dataset.v)),
    aifCeoRun: () => { const S = SE.S, d = SE.aifCeoRun(S.execs && S.execs.ceo ? S.execs.ceo.name : 'CEO'); H.toast(d.length ? 'CEO: ' + d.map(p => p.title).join('; ') : 'Nothing to do.', d.length ? 'good' : 'bad'); U.refresh(true); }
  });
  document.addEventListener('click', (e) => {
    if (U.tab !== 'aifactory' || !e.target.closest) return;
    const c = e.target.closest('#view-aifactory [data-aif]'); if (!c || e.target.closest('button,summary,details,a,input,select')) return;
    pick(c.dataset.aif);
  });
  document.addEventListener('click', (e) => { const t = e.target.closest && e.target.closest('[data-tab]'); if (t) setTimeout(() => { if (U.tab === 'aifactory' || U._aifWas) U.side(); U._aifWas = U.tab === 'aifactory'; }, 0); }, true);
  const basePage = U.afterPage;
  U.afterPage = function () { if (basePage) basePage.apply(this, arguments); if (U.tab === 'aifactory') mark(); };
  // sub-page switch resets the panel
  if (U.CREDITS) U.CREDITS.push('NVIDIA DGX-1 rack (NetApp ONTAP AI) - Qdrddr, CC BY-SA 4.0', 'DATARMOR computing centre - Gregory Rocher / Ifremer, CC BY 4.0', 'NVIDIA H100 and COMPUTEX 2024 GB200 NVL72 photos - Geekerwan, CC BY 3.0', 'NVIDIA DGX GB200 rack - Pokiiri, CC BY-SA 4.0', 'Google Data Center, The Dalles - Visitor7, CC BY-SA 3.0', 'Data center roof and cooling tower - Rsparks3, CC0');
  const baseSub = U.ACT.aSub; U.ACT.aSub = (el) => { U.aifSel = ''; baseSub(el); U.side(); };
})();
