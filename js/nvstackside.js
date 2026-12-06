/* ============================================================================
 * SILICON EMPIRE - 🧩 Ecosystem right panel ("Lab overview"): click any card, row or
 *  box on the Ecosystem tab to read a beginner explanation with a real photo.
 *  Loaded after teacher.js (it wraps U.sideFor). Elements carry data-eco="kind:key".
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc, fm, pct } = H;
  const st = document.createElement('style');
  st.textContent = `#view-ecosys [data-eco]{cursor:pointer}#view-ecosys [data-eco]:hover{outline:1px solid rgba(182,255,0,.45)}#view-ecosys .eco-on{outline:2px solid var(--acid)!important;box-shadow:0 0 16px rgba(182,255,0,.25)}
.ecologos{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}.ecologos img{height:22px;max-width:90px;object-fit:contain;background:#fff;border-radius:4px;padding:2px 4px}
.ecoside p{margin:6px 0}.ecoside .like{border-left:3px solid var(--acid);padding-left:8px}.ecoside .live{border:1px solid rgba(0,229,255,.35);border-radius:10px;padding:8px 10px;background:rgba(0,229,255,.05)}`;
  document.head.appendChild(st);
  const IMG = (f, cap) => [f, cap];
  const PH = {
    cuda: IMG('img/nv_cudaflow.png', 'How a CUDA program runs: copy data to the GPU, launch thousands of threads, copy results back (Tosaka, CC BY 3.0)'),
    g80: IMG('img/nv_g80.jpg', 'NVIDIA G80 GPU, the first CUDA chip, 2006 (Hyins, public domain)'),
    g8800: IMG('img/nv_8800.jpg', 'GeForce 8800 GTX board, 2006 (Hyins, public domain)'),
    hbm: IMG('img/nv_p100hbm.jpg', 'Cut through a Tesla P100: HBM stack (logic die + DRAM dies) on the silicon interposer (Fritzchens Fritz, CC0)'),
    hbmsch: IMG('img/nv_hbm.png', 'High-bandwidth memory: DRAM dies stacked on a logic die, joined by through-silicon vias (ScotXW, CC BY-SA 4.0)'),
    interposer: IMG('img/nv_interposer.jpg', 'A GPU with four HBM stacks on one silicon interposer (C. Spille / PCGH, CC BY-SA 4.0)'),
    foxconn: IMG('img/nv_foxconn.jpg', 'Foxconn (Hon Hai) Dingpu plant, Taiwan (Padai, CC BY-SA 4.0)'),
    rtx: IMG('img/nv_rtx2080.jpg', 'GeForce RTX 2080 graphics card, 2018 (Jacek Halicki, CC BY-SA 4.0)'),
    tsmc: IMG('img/nv_tsmc.jpg', 'TSMC Fab 18, Tainan, 2025 (4300streetcar, CC BY 4.0)'),
    b200: IMG('img/nv_b200.jpg', 'NVIDIA DGX B200 with 8 Blackwell GPUs in a data-center rack (Javils00, CC0)'),
    dgx: IMG('img/sw_dgx.jpg', 'NVIDIA DGX Spark (Daniel Lu, CC BY-SA 4.0)'),
    dc: IMG('img/sw_datacenter.jpg', 'Rows of servers in a data center'),
    stepper: IMG('img/stepper.jpg', 'A lithography scanner'), clean: IMG('img/cleanroom.jpg', 'Semiconductor clean room (Jefferson Lab, public domain)'),
    quartz: IMG('img/quartz.jpg', 'Quartz, the raw material for silicon (JJ Harrison, CC BY-SA 2.5)'), ingot: IMG('img/ingot.jpg', 'A silicon crystal ingot'),
    wafer: IMG('img/wafer.jpg', 'A finished 300 mm wafer full of chips'), waferdies: IMG('img/waferdies.jpg', 'Dies on a wafer (Eclipse, CC BY-SA 3.0)'),
    implant: IMG('img/implant.jpg', 'Ion implantation machine (Guillaume Paumier, CC BY-SA 3.0)'), track: IMG('img/track.jpg', 'Wafer track: coats and develops photoresist'),
    prober: IMG('img/prober.jpg', 'Wafer prober testing every die (GUCCIN, CC BY-SA 3.0)'), poly: IMG('img/polysi.jpg', 'Polysilicon (Georg Slickers, CC BY-SA 3.0)'),
    design: IMG('img/designctr.jpg', 'A chip design center'), tpu: IMG('img/p_tpu.jpg', 'An AI accelerator board (Zinskauf, CC BY-SA 4.0)'),
    laptop: IMG('img/p_laptop.jpg', 'A laptop main board'), phone: IMG('img/p_phone.jpg', 'A phone processor board'), gpudie: IMG('img/gpudie.jpg', 'A GPU die (Fritzchens Fritz, CC0)'),
    transformer: IMG('img/transformer.jpg', 'Transformer model diagram'), hinton: IMG('img/sw_hinton.jpg', 'Geoffrey Hinton, whose students trained AlexNet on two GeForce cards (Arthur Petron, CC BY-SA 4.0)')
  };
  const fig = (p) => p ? `<figure class="hero a" style="margin:10px 14px 4px"><img src="${p[0]}" alt="" loading="lazy"><figcaption>${esc(p[1])}</figcaption></figure>` : '';
  const logos = (ids) => `<div class="ecologos">${ids.map(t => `<img src="img/logo_${t}.png" alt="${t}" onerror="this.remove()">`).join('')}</div>`;
  const chk = (q, a) => `<div class="sec"><h4>Quick check</h4><p>${esc(q)}</p><details><summary class="muted">Show the answer after you have guessed</summary><p>${esc(a)}</p></details></div>`;
  const box = (title, tag, photo, body, closeAct) => `<div class="side-h"><h3 class="a">LAB OVERVIEW</h3>${window.desktop && window.desktop.aiStatus ? `<button class="btn sm acid" data-act="aiTopic" data-q="${esc(title)}" title="Ask the AI teacher about this (uses your books + Wikipedia)">🤖 Ask AI</button>` : ''}<button class="btn sm" data-act="${closeAct || 'ecoSel'}" data-v="">✕</button></div><div class="ecoside">${fig(photo)}<div class="sec"><b>${esc(title)}</b> ${tag || ''}</div>${body}</div>`;
  const sec = (h, html) => `<div class="sec"><h4>${h}</h4>${html}</div>`;
  const rname = (id) => (SE.RESEARCH.find(r => r.id === id) || { name: id }).name;
  const done = (id) => !!(SE.S.research[id] && SE.S.research[id].state === 'done');

  /* ---------- the moat flow boxes */
  const FLOW = {
    sold: ['Chips sold', PH.g8800, 'Every graphics card, AI accelerator or superchip you sell lands in somebody\'s computer.', 'seeds in a field: each one sold can grow into a customer who writes software for you.', 'not every card is used for programming; most gamers never write CUDA code, but a few do, and they are enough.',
      () => `Install-base types counted now: <b>${Object.keys(SE.ecoBaseTypes()).join(', ')}</b>.`, ['If you switch CUDA to "pro cards only", which chips still grow the install base?', 'Only AI accelerators and superchips. Gaming GPUs, consoles and laptops stop counting.']],
    base: ['Install base', PH.dc, 'How many of your chips are in use in the world right now. Old ones retire after about five years.', 'a phone network: the more people have the same phone, the more apps get written for it.', 'a big install base of OLD chips helps less than one of new chips; developers target what people will buy next.',
      () => `Your install base: <b>${Math.round(SE.eco().base).toLocaleString('en-US')}</b> chips. Jensen Huang (2026): NVIDIA has "several hundred million GPUs out there".`, ['Why did NVIDIA put CUDA even on cheap gaming cards?', 'Because "install base defines an architecture": students and researchers could start on a gaming card, and AlexNet (2012) was trained on two GTX 580s.']],
    devs: ['Developers', PH.hinton, 'Programmers who know your platform and write software, libraries and AI models for it.', 'teachers at a school: the more good teachers know a subject, the more students learn it.', 'developers can leave; if a rival is much faster for long enough, code gets ported.',
      () => `You have <b>${Math.round(SE.eco().devs).toLocaleString('en-US')}</b> developers, heading to <b>${Math.round(SE.ecoDevTarget()).toLocaleString('en-US')}</b>. Each month they move 4% of the way. The target grows with the square root of the install base, times libraries, open models, agents and partners.`, ['What raises the developer target fastest once the install base is large?', 'Libraries (cuDNN ×1.5, CUDA-X ×1.4), open models ×1.25, agents ×1.2 and cloud partners ×1.2: they multiply the target.']],
    libs: ['Libraries & apps', PH.cuda, 'Ready-made, hand-tuned code (cuDNN, cuBLAS, RAPIDS, cuLitho...). Developers call one function and get the speed for free.', 'a cookbook: nobody invents bread from scratch; they follow a recipe that already works.', 'a library only helps on the hardware it was tuned for; that is exactly why it locks customers in.',
      () => `Libraries now: <b>${SE.ecoLibs()}</b>. GTC 2026: about 1,000 CUDA-X libraries and "a couple hundred thousand" open-source projects on CUDA.`, ['Why is a library worth more than a faster chip to many customers?', 'Because rewriting and re-testing years of software costs more than the chip. The library makes switching expensive.']],
    moat: ['The moat', PH.b200, 'Everything that makes customers stay with you even when a rival chip is a bit faster or cheaper.', 'a castle moat: the wider it is, the harder it is for attackers (rivals) to get in.', 'a moat slows rivals down; it does not stop a much better product forever (Jensen calls Google TPUs and Amazon Trainium serious competitors).',
      () => `Moat ${Math.round(SE.ecoMoat() * 100)}/100 → AI chips demand ×${(1 + 0.25 * SE.ecoMoat()).toFixed(2)}, GPUs ×${(1 + 0.15 * SE.ecoMoat()).toFixed(2)}, research +${(5 * SE.ecoMoat()).toFixed(1)}%. 3 million developers ≈ 63/100.`, ['Your moat is 90 and a rival launches a chip 10% faster. What happens?', 'You keep most customers: the moat (up to +25% appeal) outweighs a 10% speed gap, but if the gap keeps growing, you lose them.']],
    bet: ['The CUDA bet', PH.g80, 'Putting CUDA on every GPU from the G80 (2006) on. It needed extra hardware on every chip.', 'building roads before there are cars: expensive and empty at first, the whole economy later.', 'it only pays off if developers really come; without libraries and research, an empty platform is just cost.',
      () => `Extra cost on your gaming GPUs now: <b>+${pct(SE.cudaPenalty(), 0)}</b> (starts at 30%, falls 4 points a year to 5%). Jensen (Lex Fridman #494): cost rose about 50% at a 35% gross margin, the value fell to about $1.5 billion, and it took a decade to pay back.`, ['Why does the extra cost shrink over time in the game?', 'Because later GPUs are designed around general cores anyway, and the volume of CUDA chips spreads the fixed cost. In 2006 it was pure extra.']]
  };
  function flowCard(k) {
    const f = FLOW[k]; if (!f) return null;
    return box(f[0], '<span class="tag real">REAL idea</span>', f[1], sec('What it is', `<p>${esc(f[2])}</p>`) + sec('Think of it like…', `<p class="like">${esc(f[3])}</p><p class="muted"><b>Where the comparison breaks:</b> ${esc(f[4])}</p>`) + `<div class="sec live">${f[5]()}</div>` + chk(f[6][0], f[6][1]));
  }

  /* ---------- partners */
  const PART = {
    p_tsmc: [PH.tsmc, ['TSM'], 'renting the best kitchen in town instead of building your own: you bring the recipe, they cook at scale.', 'Which partner lowers the price of every wafer you buy?', 'TSMC: wafer cost ×0.94 and defects ×0.93.'],
    p_eda: [PH.design, ['SNPS', 'CDNS'], 'the CAD software an architect uses: nobody draws a skyscraper by hand any more, and nobody draws 100 billion transistors by hand.', 'What do EDA tools do?', 'They turn a chip description into the exact shapes on every mask and check that it works before it is made.'],
    p_hyper: [PH.dc, ['AMZN', 'MSFT', 'GOOGL', 'ORCL'], 'shelf space in the biggest supermarkets: if they stock you, every shopper can buy you.', 'Why do clouds raise the number of developers?', 'Anyone can rent your chips for an hour with a credit card, so students and start-ups try your platform without buying hardware.'],
    p_hbm: [PH.hbm, ['MU'], 'a reserved supply of the rarest ingredient: no HBM, no AI chip.', 'What is inside an HBM stack?', 'Several thin DRAM dies stacked on a logic die, joined by thousands of vertical wires (through-silicon vias).'],
    p_cowos: [PH.interposer, ['TSM'], 'booking the only big oven in town years ahead: the chips are useless until they are "baked" together with their memory.', 'Why was CoWoS a bottleneck in 2023-24?', 'Every big AI GPU needs it to sit next to its HBM, and demand grew far faster than TSMC\'s packaging lines.'],
    p_labs: [PH.dgx, ['META'], 'a car maker sending engineers to a racing team: the best drivers tune the car, and everyone sees which car wins.', 'Why put your own engineers inside AI labs?', 'They tune the lab\'s software for your chips (Jensen: often "another 2x"), and the best models then run best on your hardware.'],
    p_odm: [PH.foxconn, ['DELL'], 'a builder who turns an architect\'s drawings into a real house: NVIDIA draws the rack, Foxconn and Quanta build it.', 'How many parts are in a Vera Rubin rack?', 'About 1.3 million, from about 150 supply-chain partners in Taiwan.'],
    p_asml: [PH.stepper, ['ASML'], 'getting the newest camera before anyone else: sharper pictures mean smaller transistors.', 'Why is ASML so important?', 'It is the only company in the world that makes EUV lithography machines.'],
    p_auto: [PH.tpu, [], 'selling the brain, not the car: car makers build the vehicle, you supply the computer that drives it.', 'Where does the money come from in this deal?', 'A royalty for every car with your computer: about $25M a month in the game.'],
    p_neo: [PH.b200, ['CRWV'], 'early adopters at a shop opening: they buy the new model on day one and tell everyone.', 'What makes a "neocloud" different from AWS?', 'It rents only AI GPUs, and buys each new generation first and fastest.'],
    p_fusion: [PH.b200, ['MTK', 'QCOM'], 'letting other brands plug into your railway: you lose some ticket sales but the whole network grows.', 'What is the downside of NVLink Fusion?', 'Customers can use someone else\'s CPU in your rack, so your own server CPUs lose a little demand (−2% in the game).'],
    p_mtk: [PH.laptop, ['MTK', 'MSFT'], 'a joint recipe from two chefs: one does the CPU, the other the graphics.', 'What is RTX Spark?', 'A 3 nm Arm Windows PC chip shown at Computex 2026, with a 20-core CPU made with MediaTek and a Blackwell GPU.'],
    p_telco: [PH.phone, [], 'turning every mobile mast into a small computer that can also run AI.', 'What does AI-RAN mean?', 'The radio signal processing of a 5G/6G base station runs on the same GPU that can also run AI models.']
  };
  function partnerCard(id) {
    const p = SE.partnerOf(id), x = PART[id]; if (!p) return null;
    const E = SE.eco(), has = !!E.partners[id], open = SE.partnerOpen(p);
    const live = has ? `<b class="a">🤝 Signed ${SE.fmtDate(E.partners[id].d)}.</b> Its effect is active now.` : open ? `Sign for <b>${fm(SE.partnerCost(p))}</b> on the Partners page.` : `🔒 Opens in ${p.from}${p.req.length ? ' and needs ' + p.req.map(rname).map(esc).join(', ') : ''}.`;
    return box(p.icon + ' ' + p.name, '<span class="tag real">REAL partner</span>', x && x[0], (x && x[1].length ? `<div class="sec">${logos(x[1])}</div>` : '') +
      sec('Who', `<p>${esc(p.who)} · from ${p.from}</p>`) + sec('What it gives you', `<p>${esc(p.what)}</p>`) +
      (x ? sec('Think of it like…', `<p class="like">${esc(x[2])}</p>`) : '') + sec('Real world', `<p>${esc(p.real)}</p>`) +
      `<div class="sec live">${live} <span class="muted">Effects are SIM sizes; partners and dates are REAL.</span></div>` + (x ? chk(x[3], x[4]) : ''));
  }

  /* ---------- GPU generations */
  const GENPH = { Tesla: PH.g80, Fermi: PH.gpudie, Kepler: PH.gpudie, Maxwell: PH.gpudie, Pascal: PH.hbm, Volta: PH.tpu, Turing: PH.rtx, Ampere: PH.dc, Hopper: PH.interposer, 'Ada Lovelace': PH.rtx, Blackwell: PH.b200, 'Blackwell Ultra': PH.b200, Rubin: PH.b200, 'Rubin Ultra': PH.dc, Feynman: PH.dc };
  const GENLIKE = { Tesla: 'giving every worker the same toolbox: any core can do any job, so programmers can use them all.', Volta: 'a calculator with a special "multiply a whole table at once" button.', Turing: 'tracing every ray of light like a real camera, then letting AI fill in the gaps.', Hopper: 'writing numbers with fewer digits so twice as many fit on the page.', Blackwell: 'two maximum-size pages glued so well that they read as one book.', Rubin: 'a whole rack designed as one machine: chips, memory, network, power and water cooling together.' };
  function genCard(i) {
    const g = SE.NV_GENS[+i]; if (!g) return null;
    const prev = SE.NV_GENS[+i - 1], ratio = prev && prev[4] && g[4] ? (g[4] / prev[4]).toFixed(1) : null;
    return box(g[1] + ' (' + g[0] + ')', g[6] ? '<span class="tag est">ANNOUNCED</span>' : '<span class="tag real">REAL</span>', GENPH[g[1]],
      sec('Flagship', `<p><b>${esc(g[2])}</b> · ${esc(g[3])} · ${g[4] ? g[4] + ' billion transistors' : 'transistors not public'}</p>`) +
      sec('What was new', `<p>${esc(g[5])}</p>`) + (GENLIKE[g[1]] ? sec('Think of it like…', `<p class="like">${esc(GENLIKE[g[1]])}</p>`) : '') +
      (ratio ? `<div class="sec live">${ratio}× the transistors of ${esc(prev[1])}. ${+ratio < 1.3 ? 'Little growth in transistors: the gain came from design, number formats or software.' : 'Most of the jump came from a newer factory process.'}</div>` : '') +
      chk('Hopper → Blackwell gave "30x to 50x" more AI inference with only about 2.6x the transistors. Where did the rest come from?', 'Co-design: FP4 numbers, a bigger NVLink domain (72 GPUs act as one), better software (Dynamo) and liquid cooling, not just more transistors.'));
  }

  /* ---------- manufacturing steps */
  const FABPH = [PH.quartz, PH.poly, PH.track, PH.stepper, PH.clean, PH.implant, PH.waferdies, PH.clean, PH.prober, PH.interposer, PH.b200];
  const FABLIKE = ['growing one giant perfect crystal, like rock candy on a string, then slicing it like bread.', 'painting a whole wall before cutting a pattern into it.', 'putting sun-cream that reacts to light on the wafer.', 'a slide projector that shrinks the picture 4x onto the wafer.', 'a stencil: what the resist covers survives, everything else is etched away.', 'a salt shaker that sprinkles a tiny bit of another element to change how silicon conducts.', 'building a city\'s motorways and streets in 17 stacked levels, then sanding each level flat.', 'a surgeon washing hands between every step: one dust speck kills a chip.', 'a school exam: chips that fail some parts are sold as cheaper models instead of thrown away.', 'putting the chip and its memory on one tiny "circuit board made of silicon".', 'packing thousands of chips into a fridge-sized cabinet with water pipes and power bars.'];
  function fabCard(i) {
    const s = SE.FAB_STEPS[+i]; if (!s) return null;
    return box((+i + 1) + '. ' + s[0], '<span class="tag real">REAL process</span>', FABPH[+i], sec('What happens', `<p>${esc(s[1])}</p>`) + sec('Think of it like…', `<p class="like">${esc(FABLIKE[+i] || '')}</p>`) +
      `<div class="sec live">In the game: wafer cost, defects and packaging cost come from your Process research, fabs (🌐 Industry) and partners (TSMC, ASML, CoWoS). Now: wafer ×${SE.synMult('wafer').toFixed(2)}, defects ×${SE.synMult('defect').toFixed(2)}, packaging ×${SE.synMult('pack').toFixed(2)} from synergies.</div>` +
      chk('A chip needs 940 steps and each one works 99.99% of the time. Roughly what share of chips survive all of them?', 'About 0.9999^940 ≈ 91%. That is why every step must be almost perfect, and why cleaning and inspection happen between nearly every step.'));
  }

  /* ---------- research rows */
  const RPH = { cuda: PH.g80, cudnn: PH.hinton, cudax: PH.cuda, culitho: PH.stepper, openmodels: PH.transformer, agents: PH.dgx, tensorcore: PH.tpu, rtcore: PH.rtx, fp8: PH.interposer, cowosl: PH.interposer, fp4: PH.b200, hbm4: PH.hbmsch, lpu: PH.dc, hotliquid: PH.b200, feynman: PH.dc, bspd: PH.waferdies, highna: PH.stepper };
  function resCard(id) {
    const r = SE.RESEARCH.find(x => x.id === id); if (!r) return null;
    const s = SE.S.research[id] || {}, state = s.state === 'done' ? '✅ done' : SE.S.active.some(a => a.id === id) ? '⏳ running' : r.year > SE.yearFrac() ? '🔒 opens ' + r.year : (s.state || 'locked');
    return box(r.name, /FUTURE/.test(r.name) ? '<span class="tag est">EST</span>' : '<span class="tag real">' + r.year + '</span>', RPH[id],
      sec('How it works', `<p>${esc(r.principle)}</p>`) + sec('In the game', `<p>${esc(r.gain)}</p>`) +
      `<div class="sec live">Status: <b>${esc(state)}</b> · cost ${fm(r.cost)} · ${r.days} days · needs ${r.req.map(rname).map(esc).join(', ') || 'nothing'}.<div class="toolbar" style="margin-top:6px"><button class="btn sm acid" data-act="ecoLesson" data-id="${id}">🎓 Full lesson on 🔬 R&amp;D</button></div></div>`);
  }

  /* ---------- overview (nothing picked) */
  function overview() {
    const sub = U.eSub || 'eco', E = SE.S.eco;
    const T = {
      eco: ['CUDA & developers', PH.g8800, 'This page shows the loop that made NVIDIA: chips sold → install base → developers → libraries → more customers. Tap any box in the loop, the CUDA bet panels or a research row to read about it.'],
      partners: ['Partners', PH.tsmc, 'NVIDIA owns no fab, memory plant or rack factory. Tap a partner card to see who they are, what they give you and the real story.'],
      gens: ['Chip generations', PH.b200, 'Twenty years of NVIDIA GPUs, from 0.68 to 336 billion transistors. Tap a row to see what was new and why.'],
      fab: ['Manufacturing', PH.clean, 'From sand to an AI rack in 11 steps. Tap a step for a photo and a plain explanation.'],
      videos: ['Videos', PH.dgx, 'The videos and transcripts this tab is built from. Open them to watch the real thing.']
    }[sub];
    const live = E && SE.ecoOpen() ? `Moat <b>${Math.round(SE.ecoMoat() * 100)}</b>/100 · developers <b>${Math.round(E.devs).toLocaleString('en-US')}</b> · partners <b>${Object.keys(E.partners).length}</b>/${SE.PARTNERS.length}${SE.partnerIncome() ? ' · partner income ' + fm(SE.partnerIncome()) + '/mo' : ''}` : 'Research <b>CUDA</b> (2007) to start your ecosystem.';
    return `<div class="side-h"><h3 class="a">LAB OVERVIEW</h3></div><div class="ecoside">${fig(T[1])}<div class="sec"><b>${esc(T[0])}</b></div><div class="sec"><p>${esc(T[2])}</p></div><div class="sec live">${live}</div></div>`;
  }

  U.LAB = { PH, fig, box, sec, chk, logos };   // shared with aifside.js
  U.ecoSide = function () {
    const k = U.ecoSel || '', i = k.indexOf(':'), kind = k.slice(0, i), key = k.slice(i + 1);
    return (kind === 'flow' && flowCard(key)) || (kind === 'p' && partnerCard(key)) || (kind === 'g' && genCard(key)) || (kind === 'f' && fabCard(key)) || (kind === 'r' && resCard(key)) || overview();
  };
  const baseSide = U.sideFor;
  U.sideFor = function () { return U.tab === 'ecosys' ? U.ecoSide() : (baseSide ? baseSide() : null); };
  const mark = () => { document.querySelectorAll('#view-ecosys .eco-on').forEach(e => e.classList.remove('eco-on')); if (U.ecoSel) { const el = document.querySelector(`#view-ecosys [data-eco="${U.ecoSel}"]`); if (el) el.classList.add('eco-on'); } };
  const pick = (k) => { U.ecoSel = k || ''; mark(); U.side(); const sd = document.getElementById('side'); if (sd) sd.scrollTop = 0;
    // phone build: the panel is a bottom sheet behind the "Inspector" button, so open it
    const sb = document.getElementById('sheetBtn'); if (k && sb && window.matchMedia('(max-width: 900px)').matches) { document.body.classList.add('sheet'); sb.textContent = '✕ Close'; } };
  Object.assign(U.ACT, {
    ecoSel: (el) => pick(el.dataset.v),
    ecoLesson: (el) => { U.teachR = el.dataset.id; U._tc = null; H.setTab('research'); }
  });
  document.addEventListener('click', (e) => {
    if (U.tab !== 'ecosys' || !e.target.closest) return;
    const c = e.target.closest('#view-ecosys [data-eco]'); if (!c || e.target.closest('button,summary,details,a,input,select')) return;
    pick(c.dataset.eco);
  });
  // opening the tab (or switching back to it) shows this tab's overview right away
  document.addEventListener('click', (e) => { const t = e.target.closest && e.target.closest('[data-tab]'); if (t) setTimeout(() => { if (U.tab === 'ecosys' || t.dataset.tab === 'ecosys' || U._ecoWas) U.side(); U._ecoWas = U.tab === 'ecosys'; }, 0); }, true);
  // keep the highlight after the page re-renders
  const basePage = U.afterPage;
  U.afterPage = function () { if (basePage) basePage.apply(this, arguments); if (U.tab === 'ecosys') mark(); };
  if (U.CREDITS) U.CREDITS.push('NVIDIA G80 GPU and GeForce 8800 GTX - Hyins, public domain', 'CUDA processing flow - Tosaka, CC BY 3.0', 'Tesla P100 HBM / interposer close-up - Fritzchens Fritz, CC0', 'High Bandwidth Memory schematic - ScotXW, CC BY-SA 4.0', 'AMD Fiji package with HBM and interposer - C. Spille / pcgameshardware.de, CC BY-SA 4.0', 'Hon Hai (Foxconn) Dingpu plant - Padai, CC BY-SA 4.0', 'MSI GeForce RTX 2080 - Jacek Halicki, CC BY-SA 4.0', 'NVIDIA DGX B200 - Javils00, CC0', 'TSMC Fab 18 - 4300streetcar, CC BY 4.0');
})();
