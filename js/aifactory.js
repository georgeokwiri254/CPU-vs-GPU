/* ============================================================================
 * SILICON EMPIRE - 🏭 AI factories, open-weight models and AI acceleration (DOM-free,
 *  loaded after superchip.js). Inspired by NVIDIA's GTC Washington D.C. keynote
 *  (28 Oct 2025): "AI factories" turn electricity into tokens; extreme co-design of
 *  CPU + GPU + NVLink + networking + software (Grace Blackwell NVL72 about 10x more
 *  tokens per megawatt than Hopper), Vera Rubin (2026), Rubin Ultra "Kyber" (2027),
 *  BlueField-4, Spectrum-X photonics, Dynamo disaggregated inference, NVQLink,
 *  Omniverse DSX factory twins and open models (Nemotron, Cosmos, GR00T...).
 *  Rack years and headline ratios are REAL / announced; money, tokens per MW and
 *  market sizes are EST so the game stays playable.
 * ==========================================================================*/
(function (SE) {
  const clamp = SE.clamp || ((v, a, b) => Math.max(a, Math.min(b, v))), fmt$ = SE.fmt$ || ((v) => '$' + Math.round(v).toLocaleString());
  const done = (id) => !!(SE.S && SE.S.research && SE.S.research[id] && SE.S.research[id].state === 'done');
  SE.aifDone = done;

  /* ------------------------------------------------------------ research: category 'AI factory' */
  const R = (o) => { if (SE.RESEARCH.some(r => r.id === o.id)) return; o.cat = 'AI factory'; o.eff = o.eff || {}; o.diff = o.diff || 'Extreme'; o.lab = o.lab || 'Data-center systems'; SE.RESEARCH.push(o); };
  R({ id: 'aif_core', name: 'AI factory (data-center scale computing)', cost: 600000000, rp: 250000, days: 200, eng: 10, p: 0.6, year: 2016, req: ['tpu'],
    principle: 'Treat a whole data center as ONE computer: thousands of AI chips, networking, power and cooling designed together. It takes in electricity and data and produces tokens (pieces of AI answers). NVIDIA DGX-1 (2016) was the first "AI supercomputer in a box".',
    gain: 'Opens the 🏭 AI Factory business: build megawatts, fill them with racks and sell tokens.', apps: 'AI clouds, model training, inference', gainKey: 'aif' });
  R({ id: 'aif_nvlink', name: 'Scale-up switch fabric (NVSwitch / NVLink)', cost: 900000000, rp: 350000, days: 220, eng: 12, p: 0.55, year: 2018, req: ['aif_core'],
    principle: 'A switch chip lets every GPU in a rack talk to every other GPU at full speed, so 16, then 72, then 144 GPUs act like one giant GPU. NVSwitch (2018); NVL72 joins 72 Blackwell GPUs with 130 TB/s (2024).',
    gain: 'AI factory tokens per MW ×1.20.', apps: 'Giant models split across many GPUs' });
  R({ id: 'aif_spectrumx', name: 'AI Ethernet scale-out (Spectrum-X)', cost: 1200000000, rp: 450000, days: 220, eng: 12, p: 0.55, year: 2023, req: ['aif_nvlink'],
    principle: 'Ordinary Ethernet drops packets and stalls when 100,000 GPUs talk at once. AI Ethernet adds congestion control and adaptive routing in switch + NIC so racks scale out to whole buildings. NVIDIA Spectrum-X (2023).',
    gain: 'AI factory tokens per MW ×1.15.', apps: 'Clusters of 100,000+ GPUs' });
  R({ id: 'aif_xgs', name: 'Scale-across: linking AI factories (Spectrum-XGS)', cost: 1300000000, rp: 500000, days: 200, eng: 12, p: 0.55, year: 2025, req: ['aif_spectrumx'],
    principle: 'Even a whole building is not big enough, so connect several AI data centers in different cities into one giant AI factory with long-distance AI Ethernet. Jensen Huang: scale up (NVLink), scale out (Spectrum-X), scale across (Spectrum-XGS).',
    gain: 'AI factory tokens per MW ×1.05 (spare capacity in one site serves another).', apps: 'Giga-scale training across sites' });
  R({ id: 'aif_dynamo', name: 'Disaggregated inference (prefill / decode split)', cost: 1500000000, rp: 600000, days: 200, eng: 14, p: 0.55, year: 2025, req: ['aif_spectrumx'],
    principle: 'Reading the question (prefill) needs raw compute; writing the answer (decode) needs memory bandwidth. Run them on different GPUs and route requests smartly. NVIDIA Dynamo (GTC 2025), the "operating system of the AI factory".',
    gain: 'AI factory tokens per MW ×1.30.', apps: 'Reasoning models, chatbots at scale' });
  R({ id: 'aif_bf4', name: 'BlueField-4 DPU (storage, security, networking offload)', cost: 1400000000, rp: 550000, days: 200, eng: 12, p: 0.55, year: 2026, req: ['aif_dynamo'],
    principle: 'A data-processing unit that runs storage, security and networking, and keeps the KV cache (the AI\'s memory of your past conversations and long contexts) close to the GPUs, so answers do not slow down as context grows. Shown by Jensen Huang at GTC Washington (Oct 2025) as part of the Vera Rubin compute tray.',
    gain: 'Tokens per MW ×1.05 and factory running costs −10%.', apps: 'Secure multi-tenant AI clouds' });
  R({ id: 'aif_cpx', name: 'Context accelerator (Rubin CPX)', cost: 2000000000, rp: 800000, days: 240, eng: 16, p: 0.5, year: 2026, req: ['aif_dynamo'],
    principle: 'A GPU built just for the prefill of million-token contexts (whole code bases, hour-long videos), with cheap GDDR7 instead of HBM. Vera Rubin NVL144 CPX racks (announced Sept 2025, shipping end of 2026).',
    gain: 'AI factory tokens per MW ×1.20.', apps: 'Coding agents, video generation' });
  R({ id: 'aif_cpo', name: 'Co-packaged optics switches (silicon photonics)', cost: 2200000000, rp: 900000, days: 260, eng: 16, p: 0.5, year: 2026, req: ['aif_spectrumx'],
    principle: 'Put the lasers and optics inside the switch package instead of in plug-in transceivers: 3.5× less power per link and millions of GPUs in one fabric. NVIDIA Spectrum-X / Quantum-X Photonics (2025-26).',
    gain: 'Tokens per MW ×1.10 (less power wasted on networking).', apps: 'Gigawatt AI factories' });
  R({ id: 'aif_dsx', name: 'Digital-twin AI factory design (Omniverse DSX)', cost: 1000000000, rp: 500000, days: 180, eng: 10, p: 0.6, year: 2026, req: ['aif_core'],
    principle: 'Design the whole gigawatt factory (power, cooling, racks) as a physically accurate 3-D simulation before pouring concrete, then run it with AI agents. Omniverse DSX blueprint, GTC Washington, Oct 2025.',
    gain: 'Power + building cost −20%.', apps: 'Faster, cheaper data-center builds' });
  R({ id: 'aif_800v', name: 'FUTURE: 800 V DC power & Kyber racks', cost: 3000000000, rp: 1200000, days: 280, eng: 18, p: 0.5, year: 2027, req: ['aif_cpo', 'aif_bf4'],
    principle: 'EST: feed racks with 800-volt direct current from the building instead of 54 V AC conversions: less copper, less heat, 600 kW per rack. Planned for Rubin Ultra "Kyber" racks (2027).',
    gain: 'Electricity cost −15% and tokens per MW ×1.05.', apps: 'Megawatt racks' });
  R({ id: 'aif_nvq', name: 'Quantum-GPU link (NVQLink)', cost: 800000000, rp: 400000, days: 160, eng: 8, p: 0.6, year: 2026, req: ['aif_core'],
    principle: 'A low-latency link between quantum processors and GPU supercomputers so GPUs can run the error correction a quantum computer needs. Announced at GTC Washington (Oct 2025) with 17 quantum-computer companies and 8 US Department of Energy labs; error correction needs terabytes moved thousands of times a second within microseconds.',
    gain: 'Research points +5% (GPU-accelerated quantum simulation).', apps: 'Hybrid quantum-classical computing' });
  const MULT = { aif_nvlink: 1.2, aif_spectrumx: 1.15, aif_xgs: 1.05, aif_dynamo: 1.3, aif_bf4: 1.05, aif_cpx: 1.2, aif_cpo: 1.1, aif_800v: 1.05 };
  SE.aifResearchMult = () => Object.keys(MULT).reduce((m, k) => done(k) ? m * MULT[k] : m, 1);

  /* ------------------------------------------------------------ rack generations (REAL years; eff = tokens per MW vs an H100 rack, EST) */
  SE.AIF_RACKS = [
    { id: 'p100', y: 2016.3, name: 'Pascal rack (DGX-1, 8× P100 per box)', kw: 13, eff: 0.04, cpm: 14e6, real: 'NVIDIA DGX-1, April 2016: "AI supercomputer in a box", first one handed to OpenAI.' },
    { id: 'v100', y: 2018.2, name: 'Volta rack (DGX-2, 16× V100 + NVSwitch)', kw: 20, eff: 0.12, cpm: 16e6, real: 'DGX-2, March 2018: 16 GPUs joined by NVSwitch, 2 petaFLOPS of tensor math.' },
    { id: 'a100', y: 2020.4, name: 'Ampere SuperPOD rack (DGX A100)', kw: 26, eff: 0.33, cpm: 18e6, real: 'DGX A100, May 2020; trained the models behind ChatGPT (Nov 2022).' },
    { id: 'h100', y: 2022.8, name: 'Hopper HGX H100 / H200 rack', kw: 40, eff: 1, cpm: 22e6, real: 'H100 shipped late 2022 and became the most wanted chip on Earth in 2023; H200 (2024) added 141 GB HBM3e.' },
    { id: 'gb200', y: 2024.9, name: 'Grace Blackwell GB200 NVL72', kw: 120, eff: 10, cpm: 25e6, real: '72 Blackwell GPUs + 36 Grace CPUs act as one GPU: a spine of 5,000 copper cables gives 130 TB/s; 1.2 million parts, about 2 tons. GTC Washington: per GPU 10× the H200 and the lowest cost per token in the world (SemiAnalysis), though it is the most expensive computer.' },
    { id: 'gb300', y: 2025.6, name: 'Blackwell Ultra GB300 NVL72', kw: 135, eff: 15, cpm: 27e6, real: 'Shipping from mid-2025: 288 GB HBM3e per GPU, about 1.5× GB200 for reasoning models.' },
    { id: 'vr144', y: 2026.7, name: 'Vera Rubin NVL144', kw: 190, eff: 45, cpm: 30e6, est: 1, real: 'Shown on stage at GTC Washington (Oct 2025): the third-generation NVLink 72 rack, completely cableless and 100% liquid-cooled. One compute tray = 2 Vera CPUs + 4 Rubin packages (8 GPU dies) + 8 ConnectX-9 + 8 Rubin CPX + BlueField-4: 100 petaFLOPS, 100× the 2016 DGX-1. In production about Oct 2026 ("this time next year, maybe slightly earlier").' },
    { id: 'kyber', y: 2027.7, name: 'Rubin Ultra NVL576 "Kyber"', kw: 600, eff: 120, cpm: 34e6, est: 1, real: 'Announced for 2027: 576 GPU dies in a vertical "Kyber" rack, 600 kW, 15 exaFLOPS FP4, 800 V DC power.' },
    { id: 'feyn', y: 2028.7, name: 'Feynman-generation rack', kw: 800, eff: 300, cpm: 38e6, est: 1, real: 'Named on NVIDIA\'s roadmap for 2028; details not public (EST).' }
  ];
  for (let y = 2030, e = 300 * 1.8, k = 1; y <= 2060; y += 2, e *= 2.6, k++) SE.AIF_RACKS.push({ id: 'fut' + k, y: y + 0.7, name: 'FUTURE: AI rack gen ' + k + ' (' + y + ')', kw: Math.round(800 * Math.pow(1.15, k)), eff: e, cpm: 38e6 * Math.pow(1.04, k), est: 1, real: 'EST: speculative AI factory rack. Tokens per megawatt keep rising through co-design.' });
  SE.aifRack = (id) => SE.AIF_RACKS.find(r => r.id === id);
  SE.aifRackOpen = (r) => SE.yearFrac() >= r.y || (SE.S && SE.S.mode === 'alt' && SE.yearFrac() >= r.y - 1);
  SE.aifFrontier = () => SE.AIF_RACKS.filter(r => SE.yearFrac() >= r.y).reduce((a, r) => r.eff > a ? r.eff : a, 0.04);

  /* ------------------------------------------------------------ state */
  SE.aif = function () {
    const S = SE.S; if (!S) return null;
    if (!S.aif) S.aif = { mw: 0, racks: {}, own: {}, models: [], training: null, hist: [], built: 0 };
    const A = S.aif; A.racks = A.racks || {}; A.own = A.own || {}; A.models = A.models || []; A.hist = A.hist || [];
    return A;
  };
  SE.aifOpen = () => done('aif_core');
  SE.aifUsedMW = () => { const A = SE.aif(); return Object.keys(A.racks).reduce((s, id) => s + A.racks[id] * (SE.aifRack(id) || { kw: 0 }).kw / 1000, 0); };
  SE.aifFreeMW = () => Math.max(0, SE.aif().mw - SE.aifUsedMW());
  const infl = () => SE.infl ? SE.infl() / SE.infl(2025) : 1;   // money in 2025 dollars
  SE.aifShellCost = (mw) => mw * 10e6 * (done('aif_dsx') ? 0.8 : 1) * infl();     // land, building, substation, cooling plant: ~$10M per MW (EST)

  // your own AI chips in the racks: no merchant margin, quality vs the best rival AI chip
  SE.aifOwnLine = () => (SE.S.products || []).filter(p => p.type === 'superchip' || p.type === 'tpu').sort((a, b) => (b.type === 'superchip') - (a.type === 'superchip'))[0] || null;
  SE.aifChipQ = function () {
    const p = SE.aifOwnLine(); if (!p) return 1;
    const riv = SE.bestRivalScore ? SE.bestRivalScore(p.type) : 0, s = p.d && p.d.score || 0;
    return riv > 0 ? clamp(Math.sqrt(s / riv), 0.4, 1.3) : 1;
  };
  SE.aifRackCost = (r, n) => Math.round(r.kw / 1000 * r.cpm * (SE.aifOwnLine() ? 0.55 : 1) * infl()) * (n || 1);

  /* ------------------------------------------------------------ the token market */
  // world spend on AI cloud tokens / GPU rental ($/year): REAL rough sizes to 2025, then EST
  const MK = [[2016, 1e9], [2018, 3e9], [2020, 6e9], [2022, 15e9], [2023, 45e9], [2024, 110e9], [2025, 220e9], [2026, 380e9], [2030, 1.3e12], [2035, 3.5e12], [2045, 1.1e13], [2080, 6e13]];
  SE.aifMarketYear = function () {
    const y = SE.yearFrac(); if (y <= MK[0][0]) return MK[0][1];
    for (let i = 1; i < MK.length; i++) if (y <= MK[i][0]) { const [y0, v0] = MK[i - 1], [y1, v1] = MK[i]; return v0 * Math.pow(v1 / v0, (y - y0) / (y1 - y0)); }
    return MK[MK.length - 1][1];
  };
  SE.AIF_TPS_H100 = 1e6;       // tokens per second from 1 MW of H100 racks (EST, mid-size model)
  SE.aifPricePerM = () => 0.38 / Math.pow(SE.aifFrontier(), 0.95) * infl();   // $ per million tokens: falls almost as fast as racks improve, so a new rack earns ~$1-2M per MW a month (EST)
  SE.aifEffOf = (id) => { const r = SE.aifRack(id), A = SE.aif(); return r.eff * SE.aifResearchMult() * (A.own[id] ? A.own[id] : 1); };
  SE.aifModelBoost = function (open) {
    const A = SE.aif(), y = SE.yearFrac();
    return A.models.filter(m => !!m.open === !!open).reduce((s, m) => s + m.w * Math.pow(0.5, Math.max(0, y - m.y)), 0);
  };
  SE.aifShareCap = () => clamp(0.12 + SE.aifModelBoost(false), 0.12, 0.5);
  SE.aifForecast = function () {
    const A = SE.aif(); if (!A || !SE.aifOpen()) return { tps: 0, tokens: 0, cap: 0, demand: 0, rev: 0, power: 0, upkeep: 0, profit: 0, util: 0, price: 0 };
    let tps = 0, capex = 0; Object.keys(A.racks).forEach(id => { const r = SE.aifRack(id), n = A.racks[id]; if (!r || !n) return; tps += n * r.kw / 1000 * SE.AIF_TPS_H100 * SE.aifEffOf(id); capex += n * r.kw / 1000 * r.cpm; });
    const price = SE.aifPricePerM(), tokens = tps * 2.628e6 * 0.85, cap = tokens / 1e6 * price, demand = SE.aifMarketYear() / 12 * SE.aifShareCap();
    const rev = Math.min(cap, demand), util = cap > 0 ? rev / cap : 0;
    const used = SE.aifUsedMW(), kWh = 70 * (done('aif_800v') ? 0.85 : 1) * infl();
    const power = used * 730 * kWh * (0.4 + 0.6 * util), upkeep = (A.mw * 25000 * infl() + capex * 0.004) * (done('aif_bf4') ? 0.9 : 1);
    return { tps, tokens: tokens * util, cap, demand, rev, power, upkeep, profit: rev - power - upkeep, util, price };
  };

  /* ------------------------------------------------------------ actions */
  const spend = (c) => { const S = SE.S; S.cash -= c; S.month.exp += c; S.month.capex = (S.month.capex || 0) + c; };
  SE.aifBuildMW = function (mw) {
    if (!SE.aifOpen()) return 'Research "AI factory (data-center scale computing)" on the 🔬 R&D tab first.';
    const c = SE.aifShellCost(mw); if (SE.S.cash < c) return mw + ' MW of building, substation and cooling costs ' + fmt$(c) + '.';
    spend(c); const A = SE.aif(); A.mw += mw; A.built += c;
    SE.news('AI FACTORY: ' + mw + ' MW of power, building and liquid cooling added (' + fmt$(c) + '). Site capacity ' + Math.round(A.mw).toLocaleString('en-US') + ' MW.', 'good');
    return '';
  };
  SE.aifBuyRacks = function (id, n) {
    const r = SE.aifRack(id); n = n || 1; if (!r) return 'Unknown rack.';
    if (!SE.aifOpen()) return 'Research the AI factory first.';
    if (!SE.aifRackOpen(r)) return r.name + ' arrives in ' + Math.floor(r.y) + '.';
    const need = r.kw / 1000 * n; if (need > SE.aifFreeMW() + 1e-9) return 'Not enough power: ' + n + ' rack(s) need ' + need.toFixed(2) + ' MW, free ' + SE.aifFreeMW().toFixed(2) + ' MW. Build more megawatts first.';
    const c = SE.aifRackCost(r, n); if (SE.S.cash < c) return n + ' × ' + r.name + ' costs ' + fmt$(c) + '.';
    spend(c); const A = SE.aif(), had = A.racks[id] || 0, q = SE.aifOwnLine() ? SE.aifChipQ() : 1;
    A.own[id] = had ? ((A.own[id] || 1) * had + q * n) / (had + n) : q; A.racks[id] = had + n; A.built += c;
    SE.news('AI FACTORY: installed ' + n + ' × ' + r.name + (SE.aifOwnLine() ? ' built with your ' + SE.aifOwnLine().name + ' chips' : ' (bought from NVIDIA)') + ' for ' + fmt$(c) + '.', 'good');
    return '';
  };
  SE.aifRetire = function (id, n) {
    const A = SE.aif(), r = SE.aifRack(id); n = Math.min(n || 1, A.racks[id] || 0); if (!n) return 'No racks of that kind.';
    A.racks[id] -= n; if (!A.racks[id]) { delete A.racks[id]; delete A.own[id]; }
    const salvage = Math.round(r.kw / 1000 * r.cpm * 0.08 * n * infl()); SE.S.cash += salvage;
    SE.news('AI FACTORY: retired ' + n + ' × ' + r.name + ' (sold for scrap and spare parts: ' + fmt$(salvage) + ').', 'info');
    return '';
  };

  /* ------------------------------------------------------------ models: open weights vs closed API */
  SE.AIF_MODELS = [
    { id: 's', name: 'Small model (8B parameters)', y: 2019, cost: 25e6, days: 60, w: 0.03, open: 0.02 },
    { id: 'm', name: 'Mid model (70B)', y: 2022, cost: 180e6, days: 110, w: 0.06, open: 0.04 },
    { id: 'l', name: 'Large model (400B)', y: 2024, cost: 900e6, days: 170, w: 0.12, open: 0.07 },
    { id: 'x', name: 'Frontier reasoning model (2T MoE)', y: 2025, cost: 5e9, days: 230, w: 0.22, open: 0.12 }
  ];
  SE.aifTrainCost = (m) => Math.round(m.cost * infl() * (SE.aif().mw >= 50 ? 0.5 : 1));   // own factory = cheaper compute
  SE.aifTrain = function (id, open) {
    const m = SE.AIF_MODELS.find(x => x.id === id), A = SE.aif(); if (!m) return 'Unknown model.';
    if (!SE.aifOpen()) return 'Research the AI factory first.';
    if (SE.yearFrac() < m.y) return m.name + ' becomes practical in ' + m.y + '.';
    if (A.training) return 'Already training one model.';
    const c = SE.aifTrainCost(m); if (SE.S.cash < c) return 'Training costs ' + fmt$(c) + ' (compute, data, researchers).';
    const days = SE.aifTrainDays ? SE.aifTrainDays(m) : m.days;
    spend(c); A.training = { id, open: !!open, left: days, total: days };
    SE.news('AI MODELS: started training a ' + m.name + (open ? ' to release with OPEN WEIGHTS' : ' for your paid API') + ' (' + fmt$(c) + ', ' + days + ' days).', 'info');
    return '';
  };
  SE.aifModelName = function (m, open) { const S = SE.S, b = (S.company || 'Our').split(' ')[0]; return b + (open ? '-Open ' : '-Pro ') + m.id.toUpperCase() + (SE.aif().models.length + 1); };
  // open models raise demand for YOUR chips (developers optimise for them); closed models win API share
  const baseSyn = SE.synMult;
  SE.synMult = function (k) {
    let m = baseSyn ? baseSyn(k) : 1; if (!SE.S || !SE.S.aif) return m;
    if (k === 'demand') m *= 1 + Math.min(0.25, SE.aifModelBoost(true));
    if (k === 'rp') { if (done('aif_nvq')) m *= 1.05; m *= 1 + Math.min(0.1, SE.aifModelBoost(true) * 0.3); }
    return m;
  };

  /* ------------------------------------------------------------ monthly money + daily training */
  const baseProd = SE.productsMonth;
  SE.productsMonth = function () {
    const o = baseProd ? baseProd() : { rev: 0, cogs: 0 }; if (!SE.S || !SE.S.aif || !SE.aifOpen()) return o;
    const f = SE.aifForecast(), A = SE.aif();
    if (A.mw > 0) {
      o.rev += f.rev; o.cogs += f.power + f.upkeep;
      A.hist.push({ d: SE.S.day, rev: f.rev, profit: f.profit, util: f.util, mw: A.mw, tok: f.tokens });
      if (A.hist.length > 240) A.hist.shift();
    }
    return o;
  };
  const baseDay = SE.dailyPeople;
  SE.dailyPeople = function () {
    if (baseDay) baseDay();
    const A = SE.S && SE.S.aif; if (!A || !A.training) return;
    if (--A.training.left > 0) return;
    const m = SE.AIF_MODELS.find(x => x.id === A.training.id), open = A.training.open, name = SE.aifModelName(m, open);
    A.models.push({ name, size: m.id, open, y: SE.yearFrac(), d: SE.S.day, w: open ? m.open : m.w });
    A.training = null;
    SE.news(open ? 'OPEN MODEL: ' + name + ' released with open weights. Developers tune it for your chips: chip demand and research get a boost.' : 'AI MODEL: ' + name + ' launched on your paid API. Your AI factories win a bigger share of token demand.', 'good');
  };

  /* ------------------------------------------------------------ keynote + open-model history (REAL) */
  SE.AIF_HIST = [
    { y: 2016.3, t: 'DGX-1: "AI supercomputer in a box"', b: 'Jensen Huang hand-delivers the first DGX-1 to OpenAI.' },
    { y: 2019.9, t: 'GPT-2 weights released (open)', b: 'OpenAI releases the full 1.5B-parameter GPT-2 after a staged release.' },
    { y: 2022.9, t: 'ChatGPT', b: 'Trained on NVIDIA A100 clusters in Azure; demand for H100s explodes.' },
    { y: 2023.5, t: 'Llama 2 (Meta, open weights)', b: '7B to 70B parameters, free for most commercial use: the open-model era begins. Mistral 7B follows in Sept.' },
    { y: 2024.2, t: 'GTC 2024: Blackwell & NVL72', b: 'Two dies joined by a 10 TB/s link; 72 GPUs in one liquid-cooled rack act as one GPU.' },
    { y: 2024.6, t: 'Llama 3.1 405B (open)', b: 'An open model close to the best closed ones.' },
    { y: 2025.05, t: 'DeepSeek-R1 (open reasoning model)', b: 'A Chinese open-weights reasoning model matches top closed models at a fraction of the training cost; chip stocks fall, then recover as reasoning needs FAR more tokens.' },
    { y: 2025.2, t: 'GTC 2025: Dynamo, Blackwell Ultra, Rubin roadmap', b: '"The more you buy, the more you make": AI factories measured in tokens per second per megawatt.' },
    { y: 2025.6, t: 'gpt-oss and Kimi K2 (open)', b: 'OpenAI\'s first open-weights models since GPT-2 (Aug 2025); Moonshot\'s 1-trillion-parameter Kimi K2 (July).' },
    { y: 2025.82, t: 'GTC Washington D.C. keynote (28 Oct 2025)', b: 'Moore\'s law and Dennard scaling have ended, so speed now comes from extreme co-design. Three scaling laws (pre-training, post-training, thinking) and two exponentials (smarter models need more compute; smarter models get used more). Half a trillion dollars of Blackwell + early Rubin orders through 2026: 6 million Blackwells shipped already, 20 million GPUs vs 4 million for Hopper\'s whole life. Blackwell now made in Arizona. Vera Rubin shown; a 1 GW AI factory holds about 8,000 racks.' },
    { y: 2025.83, t: 'Keynote: AI is work, not a tool', b: 'Software used to be tools (a ~$1 trillion IT industry); AI agents do work across a $100 trillion economy, so an AI factory produces valuable tokens like a car factory produces cars. Partners: Nokia (NVIDIA ARC for AI-native 6G), DOE (7 new AI supercomputers), CrowdStrike, Palantir, Uber (DRIVE Hyperion robotaxis), Foxconn Houston robotic factory, Disney Blue robot (Newton physics).' },
    { y: 2025.84, t: 'Keynote: NVIDIA leads open-source AI', b: 'Jensen: open models became useful thanks to reasoning, multimodality and distillation; they are the lifeblood of start-ups, and the US must lead in open source too. NVIDIA has 23 models on leaderboards, including the number-one speech, reasoning and physical-AI models (Nemotron, Cosmos, Isaac GR00T, Clara).' },
    { y: 2026.7, t: 'Vera Rubin NVL144', b: 'Announced for the second half of 2026: about 3.3× Blackwell Ultra.', est: 1 },
    { y: 2027.7, t: 'Rubin Ultra "Kyber" NVL576', b: '600 kW racks on 800 V DC power.', est: 1 },
    { y: 2028.7, t: 'Feynman generation', b: 'Next architecture on the roadmap.', est: 1 }
  ];
  if (SE.NEWS_1971) SE.NEWS_1971.push(
    ['2025-10-28', 'NVIDIA GTC Washington D.C.: Jensen Huang reports half a trillion dollars of Blackwell + Rubin orders through 2026 (6 million Blackwells already shipped), shows the cableless Vera Rubin tray, BlueField-4, NVQLink (quantum + GPU, 17 quantum companies, 8 DOE labs), 7 new DOE AI supercomputers, NVIDIA ARC 6G with Nokia, Omniverse DSX AI factories and robotaxis with Uber, and says NVIDIA leads open-source AI models.'],
    ['2025-01-27', 'DeepSeek-R1, an OPEN-WEIGHTS reasoning model trained cheaply, wipes $590 billion off NVIDIA\'s market value in one day. Within months reasoning models drive token demand far higher.'],
    ['2023-07-18', 'Meta releases Llama 2 with open weights for commercial use: open AI models take off.']);

  // glossary for tips.js
  SE.TIPS_EXTRA = (SE.TIPS_EXTRA || []).concat([
    [['AI factory', 'AI factories'], 'aifactory', 'AI factory: a data center built only to make AI: it takes in electricity and produces tokens. Measured in tokens per second per megawatt.'],
    [['tokens', 'token'], 'token', 'Token: a piece of a word (about ¾ of an English word). AI models read and write tokens; AI clouds sell them by the million.'],
    [['open weights', 'open-weight', 'open model'], 'openw', 'Open-weights model: the trained numbers (weights) are published so anyone can run and fine-tune the model on their own chips (Llama, DeepSeek, Qwen, gpt-oss, Nemotron).'],
    [['NVL72'], 'nvl72', 'NVL72: 72 Blackwell GPUs and 36 Grace CPUs in one liquid-cooled rack, joined by NVLink so they work as one giant GPU (2024).'],
    [['prefill'], 'prefill', 'Prefill: the model reads your whole prompt at once (compute-heavy). Decode then writes the answer one token at a time (memory-heavy).'],
    [['DPU', 'BlueField'], 'dpu', 'DPU (data processing unit): a network card with its own CPU cores that handles storage, security and networking so GPUs only do AI.']
  ]);

  // restore: older saves get the state lazily through SE.aif(); research ids are filled by the engine's restore
})(window.SE);
