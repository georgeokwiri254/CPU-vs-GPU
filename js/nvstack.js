/* ============================================================================
 * SILICON EMPIRE - 🧩 Ecosystem: CUDA, developers, partnerships and AI-chip generations
 *  (DOM-free, loaded after aifactory.js; also in tools/headless_test.js).
 *  Sources (read 2026-12-06): NVIDIA GTC 2024 Blackwell press release, GTC 2026 keynote
 *  (16 Mar 2026) and GTC Taipei / Computex 2026 transcripts, Jensen Huang on the Lex Fridman
 *  Podcast #494 and on Dwarkesh Patel (Apr 2026), Branch Education "How are microchips made?".
 *  Years, chip specs and partner names are REAL; the money and the size of every in-game
 *  effect are SIM so the game stays balanced.
 * ==========================================================================*/
(function (SE) {
  const clamp = SE.clamp || ((v, a, b) => Math.max(a, Math.min(b, v))), fmt$ = SE.fmt$ || ((v) => '$' + Math.round(v).toLocaleString());
  const done = (id) => !!(SE.S && SE.S.research && SE.S.research[id] && SE.S.research[id].state === 'done');
  const infl = (y) => SE.infl ? SE.infl(y) : 1;
  SE.NONGEN_CATS = Object.assign(SE.NONGEN_CATS || {}, { Quantum: 1, 'AI factory': 1, Ecosystem: 1, 'AI chips': 1 });

  /* ------------------------------------------------------------ research */
  const R = (o) => { if (SE.RESEARCH.some(r => r.id === o.id)) return; o.eff = o.eff || {}; o.diff = o.diff || 'Hard'; SE.RESEARCH.push(o); };
  // --- software ecosystem (cat 'Ecosystem')
  R({ id: 'cuda', cat: 'Ecosystem', name: 'CUDA platform (one language for every GPU)', cost: 150000000, rp: 150000, days: 200, eng: 10, p: 0.7, year: 2007, req: ['gpgpu'], lab: 'GPU software team',
    principle: 'Give programmers a C-like language, a compiler and libraries so the thousands of small GPU cores can run ordinary maths, and put it on EVERY graphics card so there is a huge install base to write for. NVIDIA announced CUDA with the GeForce 8800 (G80) in Nov 2006; CUDA 1.0 shipped in 2007. Jensen Huang (Lex Fridman #494): it raised the chip cost by about 50% in a company with a 35% gross margin, the share price fell to about $1.5 billion, and it took a decade to pay off. "Install base defines an architecture."',
    gain: 'Opens the 🧩 Ecosystem: install base → developers → a moat that lifts demand for your GPU and AI chips. Choose whether CUDA goes on ALL your GPUs (costly, fast install base) or only on pro cards.', apps: 'Scientific computing, later deep learning', gainKey: 'eco' });
  R({ id: 'cudnn', cat: 'Ecosystem', name: 'Deep-learning libraries (cuDNN)', cost: 250000000, rp: 220000, days: 200, eng: 10, p: 0.65, year: 2014, req: ['cuda'], lab: 'GPU software team',
    principle: 'In 2012 AlexNet was trained on two GeForce GTX 580 gaming cards and won ImageNet by a huge margin. NVIDIA then wrote cuDNN (Sept 2014): hand-tuned building blocks (convolutions, matrix maths) that every AI framework (Caffe, TensorFlow, PyTorch) calls. Developers get speed for free, so they stay.',
    gain: 'Libraries 10 → 40: developer growth ×1.5. GPUs / AI chips without it lose up to 4% demand after 2014.', apps: 'Deep learning frameworks' });
  R({ id: 'cudax', cat: 'Ecosystem', name: 'CUDA-X domain libraries', cost: 600000000, rp: 350000, days: 240, eng: 14, p: 0.6, year: 2018, req: ['cudnn'], lab: 'GPU software team',
    principle: 'One library per industry: data science (RAPIDS cuDF, 2018), chip design, genomics (Parabricks), 5G radio (Aerial), physics (Warp), optimisation (cuOpt), vector search (cuVS). Each one opens a new market for the same GPUs. By 2026 NVIDIA counts about 1,000 CUDA-X libraries.',
    gain: 'Libraries → 400: developer growth ×1.4. Without it, GPU / AI chips lose up to 5% demand after 2018.', apps: 'Every industry' });
  R({ id: 'culitho', cat: 'Ecosystem', name: 'Computational lithography on GPUs (cuLitho)', cost: 900000000, rp: 400000, days: 240, eng: 12, p: 0.6, year: 2023, req: ['cudax', 'euv7'], lab: 'Lithography software',
    principle: 'Before a chip is made, its masks must be corrected for the way light bends (optical proximity correction). That used to take weeks on huge CPU farms. cuLitho (GTC 2023, used by TSMC from 2024) runs it on GPUs about 40x faster: the chip industry uses AI chips to make better chips.',
    gain: 'Wafer cost ×0.96 and defects ×0.95.', apps: 'Mask making, every fab', eff: { waferCostMult: 0.96, defectMult: 0.95 } });
  R({ id: 'openmodels', cat: 'Ecosystem', name: 'Open-weight model family (Nemotron, Cosmos, GR00T)', cost: 1200000000, rp: 500000, days: 220, eng: 14, p: 0.6, year: 2024, req: ['cudax', 'aif_core'], lab: 'AI research',
    principle: 'Train your own AI models and publish the weights for free, with the training data and recipes. Start-ups, universities and countries build on them and tune them for YOUR chips. NVIDIA: Nemotron (language), Cosmos (physical world), Isaac GR00T (robots), Alpamayo (self-driving). GTC 2026: "nearly three million open models" exist; Jensen calls open models "the lifeblood" of start-ups.',
    gain: 'Your open-weight models count 1.5×; developers ×1.25.', apps: 'Start-ups, sovereign AI, research' });
  R({ id: 'agents', cat: 'Ecosystem', name: 'Agent toolkits (OpenClaw / NemoClaw)', cost: 1500000000, rp: 600000, days: 200, eng: 14, p: 0.55, year: 2026, req: ['openmodels'], lab: 'AI research',
    principle: 'AI agents read, plan, call tools and spawn sub-agents: Jensen calls agentic AI "the next scaling law", because thinking uses far more tokens than reading. GTC 2026 showed NemoClaw, an enterprise reference design around the open-source OpenClaw agent, and CUDA-X libraries shipping with agent "skills".',
    gain: 'Developers ×1.2, AI factory tokens ×1.03. Without it, AI chips lose up to 5% demand after 2026.', apps: 'Coding agents, enterprise automation' });
  // --- AI chip features (cat 'AI chips')
  const AIC = (o) => R(Object.assign({ cat: 'AI chips', lab: 'AI hardware team', diff: 'Extreme' }, o));
  AIC({ id: 'tensorcore', name: 'Tensor Cores (mixed-precision matrix units in the GPU)', cost: 1200000000, rp: 600000, days: 260, eng: 16, p: 0.55, year: 2017, req: ['cudnn', 'finfet'],
    principle: 'A Tensor Core multiplies two small matrices (4×4) in one step using 16-bit numbers and adds the result in 32-bit. NVIDIA Volta V100 (May 2017): 21.1 billion transistors, 815 mm², 640 Tensor Cores, 12 nm. AI training ran about 9x faster than on Pascal.',
    gain: 'Rivals have had them since 2017: without Tensor Cores AI accelerators / superchips lose 12% demand (GPUs 7%).', apps: 'AI training' });
  AIC({ id: 'rtcore', name: 'Ray-tracing cores + AI upscaling (DLSS)', cost: 900000000, rp: 450000, days: 220, eng: 14, p: 0.6, year: 2018, req: ['tensorcore'],
    principle: 'RT cores test which triangle a light ray hits in hardware, so games can show real reflections and shadows. Tensor Cores then draw a low-resolution frame up to 4K with AI (DLSS). NVIDIA Turing / GeForce RTX 2080 (Aug 2018), 18.6 billion transistors.',
    gain: 'Rivals have had them since 2018: without them graphics chips and consoles lose 10% demand.', apps: 'Games, film, design' });
  AIC({ id: 'fp8', name: 'Transformer Engine with 8-bit numbers (FP8)', cost: 2500000000, rp: 900000, days: 280, eng: 18, p: 0.5, year: 2022, req: ['tensorcore', 'hbm'],
    principle: 'Transformers (the T in GPT) can use 8-bit floating-point numbers for most layers: half the memory and twice the maths per watt. Hardware picks the precision layer by layer. NVIDIA Hopper H100 (Mar 2022): 80 billion transistors, TSMC 4N, HBM3, NVLink 900 GB/s.',
    gain: 'Without FP8, AI chips lose 12% demand after 2022. AI factory tokens per MW ×1.05.', apps: 'Large language models' });
  AIC({ id: 'cowosl', name: 'Two reticle-size dies as one GPU (CoWoS-L)', cost: 3500000000, rp: 1100000, days: 300, eng: 20, p: 0.45, year: 2024, req: ['fp8', 'chiplet'],
    principle: 'A lithography machine can only print a die up to about 26 × 33 mm (the reticle limit). Blackwell puts TWO maximum-size dies on a silicon bridge interposer (TSMC CoWoS-L) joined by a 10 TB/s link so software sees one GPU: 208 billion transistors on TSMC 4NP (GTC, 18 Mar 2024). Jensen: for two years NVIDIA "swarmed" CoWoS capacity, "doubled, doubled, doubled".',
    gain: 'Without it, AI chips lose 10% demand after 2024. Packaging cost ×0.95 (you learn the process).', apps: 'Biggest AI chips' });
  AIC({ id: 'fp4', name: 'FP4 inference + NVLink 5 (Blackwell)', cost: 3000000000, rp: 1000000, days: 260, eng: 18, p: 0.5, year: 2024, req: ['cowosl'],
    principle: 'Second-generation Transformer Engine adds 4-bit numbers (FP4) for inference: double the compute and model size again. NVLink 5 gives each GPU 1.8 TB/s; GB200 NVL72 = 72 GPUs + 36 Grace CPUs act as one GPU with 1.4 exaflops and 30 TB of fast memory, up to 30x the inference of the same number of H100s.',
    gain: 'Without FP4, AI chips lose 10% demand after 2024. AI factory tokens per MW ×1.08.', apps: 'Reasoning models, AI factories' });
  AIC({ id: 'hbm4', name: 'HBM4 memory stacks (Vera Rubin)', cost: 4000000000, rp: 1200000, days: 260, eng: 18, p: 0.5, year: 2026, req: ['fp4', 'hbm'], cat: 'AI chips',
    principle: 'HBM stacks DRAM dies on top of each other, joined by thousands of through-silicon vias (TSVs), right next to the GPU. HBM4 doubles the interface to 2,048 bits. Vera Rubin (in full production, June 2026) uses HBM4 from SK hynix, Micron and Samsung, TSMC 3 nm, 88-core Vera CPUs and 260 TB/s of NVLink in one rack.',
    gain: 'Without HBM4, AI chips lose 8% demand after 2026. Memory cost ×0.95.', apps: 'AI factories' });
  AIC({ id: 'lpu', name: 'SRAM inference chips (LPU / Groq 3 LPX)', cost: 3000000000, rp: 1000000, days: 240, eng: 16, p: 0.5, year: 2026, req: ['aif_dynamo', 'fp4'],
    principle: 'Keep the whole model in on-chip SRAM instead of HBM, so each token comes out with almost no waiting. NVIDIA added Groq LPU technology: a Groq 3 LPX rack holds 256 LPUs with 40 PB/s of SRAM bandwidth and sits beside Vera Rubin for the fast, premium "decode" tier (GTC 2026).',
    gain: 'AI factory tokens per MW ×1.10 (premium low-latency tokens).', apps: 'Real-time agents, chat' });
  AIC({ id: 'hotliquid', name: '45 °C hot-water liquid cooling', cost: 800000000, rp: 300000, days: 180, eng: 10, p: 0.65, year: 2026, req: ['liquid', 'aif_core'],
    principle: 'Cold plates on every chip carry heat away in water that can be as warm as 45 °C, so no chillers are needed, just dry coolers outside. The Vera Rubin tray has "no cables, no hoses, no fans" and is assembled in about five minutes instead of two hours (GTC Taipei 2026).',
    gain: 'AI factory tokens per MW ×1.04 (less power wasted on cooling).', apps: 'Dense racks' });
  AIC({ id: 'feynman', name: 'FUTURE: Feynman generation (Rosa CPU, LP40, BlueField-5)', cost: 9000000000, rp: 2500000, days: 360, eng: 24, p: 0.4, year: 2028, req: ['hbm4', 'aif_800v'],
    principle: 'EST / roadmap: the generation after Rubin Ultra (Kyber), named at GTC 2026 with a Rosa CPU, LP40 LPU, BlueField-5 and both copper and co-packaged optical NVLink. Details are not public yet.',
    gain: 'Without it, AI chips lose 10% demand once it ships (EST). AI factory tokens per MW ×1.15.', apps: 'Next AI factories' });
  // --- manufacturing (cat 'Process': real process steps, they change the wafer)
  R({ id: 'bspd', cat: 'Process', name: 'Backside power delivery (PowerVia / Super Power Rail)', cost: 9000000000, rp: 2500000, days: 320, eng: 20, p: 0.45, year: 2025, req: ['gaa'], lab: 'Nanosheet line', diff: 'Extreme',
    principle: 'Move the power wires to the BACK of the wafer, so the front has room only for signals. Less voltage drop, denser cells. Intel 18A with PowerVia (2025), TSMC A16 with Super Power Rail (2026).',
    gain: 'Clock ×1.05, defects ×0.97.', apps: 'Leading-edge CPUs and GPUs', eff: { maxKHzMult: 1.05, defectMult: 0.97 } });
  R({ id: 'highna', cat: 'Process', name: 'High-NA EUV lithography', cost: 10000000000, rp: 2800000, days: 340, eng: 20, p: 0.45, year: 2026, req: ['gaa'], lab: 'Lithography', diff: 'Extreme',
    principle: 'EUV light (13.5 nm) is made by hitting about 50,000 tin droplets a second with a laser; the plasma glows and mirrors (no lenses: EUV is absorbed by glass) carry the light to the wafer in a vacuum. High-NA (0.55) mirrors print about 1.7x smaller lines in one shot instead of two. ASML EXE:5000 (Intel received the first in 2024); about $380M each, the size of a bus. Volume use about 2026-27 (EST).',
    gain: 'Defects ×0.9 (fewer multi-patterning steps).', apps: 'Sub-2 nm chips', eff: { defectMult: 0.9 } });

  // which product types an AI-chip / ecosystem bonus applies to, and how strongly
  SE.ECO_W = { tpu: 1, superchip: 1, gpu: 0.6, dc: 0.25, work: 0.2, console: 0.3 };
  const AI_BONUS = { tensorcore: 0.12, fp8: 0.12, cowosl: 0.10, fp4: 0.10, hbm4: 0.08, feynman: 0.10, cudnn: 0.04, cudax: 0.05, agents: 0.05 };
  const GPU_ONLY = { rtcore: 0.10 };
  const AIF_MULT = { fp8: 1.05, fp4: 1.08, lpu: 1.10, hotliquid: 1.04, agents: 1.03, feynman: 1.15 };

  /* ------------------------------------------------------------ partnerships (REAL partners, SIM effects) */
  // syn: multipliers through SE.synMult (wafer, pack, mem, defect, demand, rp); ap: appeal by product type; dev: developer growth; aif: tokens per MW; inc: monthly income
  SE.PARTNERS = [
    { id: 'p_tsmc', icon: '🏭', name: 'TSMC foundry partnership', who: 'TSMC (Taiwan)', from: 1987, req: [], cost: 20e6, fee: 0,
      syn: { wafer: 0.94, defect: 0.93 }, real: 'TSMC was founded in 1987 as the first pure foundry. NVIDIA has worked with it since 1998: Jensen says "coming up on 30 years" with no legal contract, and he once turned down an offer to become TSMC\'s CEO (2013).',
      what: 'A second source of leading-edge wafers: cheaper wafers and fewer defects.' },
    { id: 'p_eda', icon: '🧮', name: 'EDA partners (Synopsys + Cadence)', who: 'Synopsys, Cadence', from: 1990, req: [], cost: 15e6, fee: 0,
      syn: { rp: 1.04 }, real: 'Synopsys (1986) and Cadence (1988) make the software every chip is designed with. Both now run their tools on NVIDIA GPUs and are NVLink Fusion design partners.',
      what: 'Faster chip design: research +4%.' },
    { id: 'p_hyper', icon: '☁️', name: 'Hyperscale clouds (AWS, Azure, Google, Oracle)', who: 'Amazon, Microsoft, Google, Oracle', from: 2010, req: ['cuda'], cost: 200e6, fee: 0,
      syn: { demand: 1.02 }, ap: { tpu: 0.08, superchip: 0.08, gpu: 0.03 }, dev: 1.2,
      real: 'AWS launched GPU instances in 2010. All four were first in line for Blackwell (2024); in 2026 about 60% of NVIDIA\'s data-center revenue came from hyperscalers.',
      what: 'Every cloud rents your chips: AI chip demand +8%, developers ×1.2.' },
    { id: 'p_hbm', icon: '🧱', name: 'HBM memory partner (SK hynix)', who: 'SK hynix (Korea)', from: 2015, req: ['hbm'], cost: 300e6, fee: 0,
      syn: { mem: 0.88 }, ap: { tpu: 0.04, superchip: 0.04 }, real: 'SK hynix made the first HBM (2013, with AMD) and became NVIDIA\'s main HBM3/HBM3E supplier. Jensen says he convinced the DRAM makers to bet on HBM.',
      what: 'Guaranteed stacked memory: memory cost ×0.88, AI chips +4%.' },
    { id: 'p_cowos', icon: '🧩', name: 'Advanced-packaging capacity (CoWoS)', who: 'TSMC packaging', from: 2016, req: ['hbm', 'chiplet'], cost: 800e6, fee: 0,
      syn: { pack: 0.88 }, ap: { tpu: 0.05, superchip: 0.05 }, real: 'Every big AI GPU sits on a CoWoS interposer with its HBM. In 2023-24 CoWoS was THE bottleneck; NVIDIA pre-booked capacity years ahead. Jensen (2026): "None of the bottlenecks last longer than a couple of years."',
      what: 'Reserved packaging lines: packaging cost ×0.88, AI chips +5%.' },
    { id: 'p_labs', icon: '🧠', name: 'Frontier AI labs (engineers embedded)', who: 'OpenAI, Meta, Anthropic, xAI', from: 2016, req: ['tpu'], cost: 2000e6, fee: 0,
      syn: { rp: 1.03 }, ap: { tpu: 0.10, superchip: 0.10 }, dev: 1.1,
      real: 'Jensen hand-delivered the first DGX-1 to OpenAI (2016). NVIDIA puts its own engineers inside AI labs to tune their software, which he says can give "another 2x" or "3x". In 2025-26 it invested in OpenAI and Anthropic (reported up to $30B and $10B).',
      what: 'The best models are tuned for your chips: AI chips +10%, research +3%.' },
    { id: 'p_odm', icon: '🔩', name: 'Rack builders (Foxconn, Quanta, Wistron)', who: 'Foxconn, Quanta, Wistron, Dell, Supermicro', from: 2017, req: ['aif_core'], cost: 400e6, fee: 0,
      syn: { pack: 0.97 }, aif: 1.05, real: 'NVIDIA designs the whole rack but does not build it: Taiwan\'s ODMs do. A Vera Rubin rack has about 1.3 million parts and about 150 Taiwan supply-chain partners (GTC Taipei 2026).',
      what: 'Racks built and tested by experts: AI factory tokens ×1.05.' },
    { id: 'p_asml', icon: '🔦', name: 'Lithography partner (ASML)', who: 'ASML (Netherlands)', from: 2019, req: ['euv7'], cost: 1000e6, fee: 0,
      syn: { defect: 0.94, wafer: 0.98 }, real: 'ASML is the only maker of EUV machines (about $200M each; High-NA about $380M). NVIDIA, ASML, TSMC and Synopsys run cuLitho together.',
      what: 'Early access to new scanners: defects ×0.94.' },
    { id: 'p_auto', icon: '🚗', name: 'Self-driving partners (DRIVE)', who: 'Mercedes, Toyota, GM, BYD, Hyundai, Uber', from: 2020, req: ['tpu'], cost: 500e6, fee: 0, inc: 25e6,
      real: 'NVIDIA DRIVE chips and the Alpamayo open driving model; GTC 2026 named Mercedes, Toyota, GM, BYD, Hyundai, Nissan, Geely and Uber robotaxis; Hyperion is used by makers of about 80% of the world\'s cars (Computex 2026).',
      what: 'Car chip royalties: about $25M a month (2020 dollars).' },
    { id: 'p_neo', icon: '🛰️', name: 'AI cloud start-ups (neoclouds)', who: 'CoreWeave, Nebius, Lambda, Crusoe', from: 2022, req: ['aif_core'], cost: 300e6, fee: 0,
      ap: { tpu: 0.04, superchip: 0.05 }, dev: 1.05, real: 'GPU-only clouds that buy racks first and fastest: CoreWeave, Lambda, Crusoe, Nebius were Blackwell launch partners; Nebius, Nscale, Together AI, Naver and others at Computex 2026.',
      what: 'Fast buyers for every new generation: AI chips +5%.' },
    { id: 'p_fusion', icon: '🔗', name: 'Open your NVLink to others (NVLink Fusion)', who: 'MediaTek, Marvell, Qualcomm, Fujitsu', from: 2025, req: ['aif_nvlink'], cost: 600e6, fee: 0, inc: 60e6, dev: 1.08,
      real: 'Computex (19 May 2025): other companies\' CPUs and custom chips can join an NVLink rack. Partners MediaTek, Marvell, Alchip, Astera Labs, Synopsys, Cadence; Qualcomm and Fujitsu CPUs. Analysts: it may cost NVIDIA some CPU sales.',
      what: 'Licence income (about $60M a month in 2025 dollars) and a bigger ecosystem; your own CPUs lose 2% demand.', ap: { dc: -0.02, work: -0.02 } },
    { id: 'p_mtk', icon: '💻', name: 'Arm PC chip with MediaTek (RTX Spark)', who: 'MediaTek, Microsoft', from: 2025, req: ['soc'], cost: 400e6, fee: 0,
      ap: { laptop: 0.06, pc: 0.04 }, real: 'Computex 2026: RTX Spark / N1X, a 3 nm Arm Windows PC chip with a 20-core CPU (with MediaTek), a 6,144-core Blackwell GPU and 128 GB unified memory.',
      what: 'Arm laptops and PCs: laptops +6%, PCs +4% demand.' },
    { id: 'p_telco', icon: '📡', name: 'AI-RAN for 5G / 6G', who: 'Nokia, T-Mobile', from: 2025, req: ['aif_core'], cost: 300e6, fee: 0, inc: 15e6,
      real: 'Oct 2025: NVIDIA invested $1B in Nokia; NVIDIA ARC base stations run the radio and AI on the same GPU. T-Mobile trials in 2026.',
      what: 'Radio base stations run on your chips: about $15M a month.' }
  ];
  SE.partnerOf = (id) => SE.PARTNERS.find(p => p.id === id);

  /* ------------------------------------------------------------ state */
  SE.eco = function () {
    const S = SE.S; if (!S.eco) S.eco = { base: 0, devs: 0, all: true, partners: {}, hist: [], since: 0, seen: S.day };
    const E = S.eco; E.partners = E.partners || {}; E.hist = E.hist || []; return E;
  };
  SE.ecoOpen = () => done('cuda');
  SE.ecoLibs = () => done('cudax') ? (done('agents') ? 1000 : 400) : done('cudnn') ? 40 : done('cuda') ? 10 : 0;
  SE.ecoMoat = () => { const E = SE.S && SE.S.eco; return E ? 1 - Math.exp(-(E.devs || 0) / 3e6) : 0; };   // 0..1; ~3M developers = 63%
  SE.partnerHas = (id) => !!(SE.S && SE.S.eco && SE.S.eco.partners[id]);
  SE.partnerCost = (p) => Math.round(p.cost * infl() / infl(p.from) / 1e5) * 1e5;
  SE.partnerOpen = (p) => SE.yearFrac() >= p.from && p.req.every(done);
  SE.cudaPenalty = function () {   // the Lex Fridman story: CUDA on every GeForce raised cost ~50%; it fades as volume and design reuse cover it
    const E = SE.S && SE.S.eco; if (!E || !E.all || !SE.ecoOpen()) return 0;
    const yrs = Math.max(0, (SE.S.day - (E.since || SE.S.day)) / 365);
    return Math.max(0.05, 0.30 - 0.04 * yrs);
  };
  const devMult = () => { const E = SE.eco(); let m = 1; if (done('cudnn')) m *= 1.5; if (done('cudax')) m *= 1.4; if (done('openmodels')) m *= 1.25; if (done('agents')) m *= 1.2; SE.PARTNERS.forEach(p => { if (E.partners[p.id] && p.dev) m *= p.dev; }); return m; };
  SE.ecoDevTarget = () => { const E = SE.eco(); return 300 * Math.sqrt(Math.max(0, E.base)) * devMult(); };
  SE.ecoBaseTypes = () => (SE.S.eco && SE.S.eco.all) ? { gpu: 1, tpu: 1, superchip: 1, console: 0.5, laptop: 0.2 } : { tpu: 1, superchip: 1 };

  SE.signPartner = function (id) {
    const p = SE.partnerOf(id), E = SE.eco(); if (!p) return 'Unknown partner.';
    if (E.partners[id]) return 'Already a partner.';
    if (!SE.partnerOpen(p)) return p.req.some(r => !done(r)) ? 'Needs research first: ' + p.req.filter(r => !done(r)).map(r => (SE.RESEARCH.find(x => x.id === r) || { name: r }).name).join(', ') : 'Opens in ' + p.from + '.';
    const c = SE.partnerCost(p); if (SE.S.cash < c) return 'Signing costs ' + fmt$(c) + '.';
    SE.S.cash -= c; if (SE.S.month) { SE.S.month.exp = (SE.S.month.exp || 0) + c; SE.S.month.capex = (SE.S.month.capex || 0) + c; }
    E.partners[id] = { d: SE.S.day };
    SE.news('PARTNERSHIP: signed with ' + p.who + ' (' + p.name + ', ' + fmt$(c) + '). ' + p.what, 'good');
    return '';
  };
  SE.endPartner = function (id) { const E = SE.eco(), p = SE.partnerOf(id); if (!E.partners[id]) return 'Not a partner.'; delete E.partners[id]; SE.news('PARTNERSHIP ended with ' + p.who + '.', 'bad'); return ''; };
  SE.setCudaAll = function (on) { const E = SE.eco(); E.all = !!on; SE.news(on ? 'CUDA now ships on EVERY one of your GPUs: each card costs more, but every gamer becomes a possible CUDA developer.' : 'CUDA now ships only on pro / data-center cards: cheaper gaming GPUs, much slower install base growth.', 'info'); return ''; };

  /* ------------------------------------------------------------ effects */
  const partnerAp = (type) => { const E = SE.S && SE.S.eco; if (!E) return 0; return SE.PARTNERS.reduce((s, p) => s + (E.partners[p.id] && p.ap && p.ap[type] ? p.ap[type] : 0), 0); };
  SE.ecoMissing = (type) => { const y = SE.yearFrac(), w = SE.ECO_W[type] || 0.05; return Object.keys(AI_BONUS).concat(type === 'gpu' || type === 'console' ? ['rtcore'] : []).filter(k => { const r = SE.RESEARCH.find(x => x.id === k); return r && y >= r.year + 0.5 && !done(k); }); };
  SE.ecoAppeal = function (type) {
    let m = 1; const w = SE.ECO_W[type] || 0.05;
    // features rivals already ship: once the real year has passed, NOT having one costs demand; having it is parity (no inflation)
    const y = SE.yearFrac(), miss = (k) => { const r = SE.RESEARCH.find(x => x.id === k); return r && y >= r.year + 0.5 && !done(k); };
    const E0 = SE.S && SE.S.eco, ramp = E0 ? clamp((SE.S.day - (E0.seen || 0)) / 365, 0, 1) : 0;   // older saves: phase in over a year
    for (const k in AI_BONUS) if (miss(k)) m *= 1 - AI_BONUS[k] * w * ramp;
    if ((type === 'gpu' || type === 'console') && miss('rtcore')) m *= 1 - GPU_ONLY.rtcore * ramp;
    if (SE.ecoOpen()) m *= 1 + 0.25 * SE.ecoMoat() * w;
    return m * (1 + partnerAp(type));
  };
  const baseAppeal = SE.prodAppeal;
  SE.prodAppeal = (p, price) => baseAppeal(p, price) * SE.ecoAppeal(p.type);
  const baseUC = SE.prodUnitCost;
  SE.prodUnitCost = (p) => { const b = baseUC(p); return (p.type === 'gpu' || p.type === 'console') ? b * (1 + SE.cudaPenalty()) : b; };
  const baseSyn = SE.synMult;
  SE.synMult = function (k) {
    let m = baseSyn ? baseSyn(k) : 1; const E = SE.S && SE.S.eco; if (!E) return m;
    SE.PARTNERS.forEach(p => { if (E.partners[p.id] && p.syn && p.syn[k]) m *= p.syn[k]; });
    if (k === 'rp' && SE.ecoOpen()) m *= 1 + 0.05 * SE.ecoMoat();
    if (k === 'pack' && done('cowosl')) m *= 0.95;
    if (k === 'mem' && done('hbm4')) m *= 0.95;
    return m;
  };
  if (SE.aifResearchMult) { const baseAif = SE.aifResearchMult; SE.aifResearchMult = () => { let m = baseAif(); for (const k in AIF_MULT) if (done(k)) m *= AIF_MULT[k]; const E = SE.S && SE.S.eco; if (E) SE.PARTNERS.forEach(p => { if (E.partners[p.id] && p.aif) m *= p.aif; }); return m; }; }
  if (SE.aifModelBoost) { const baseMB = SE.aifModelBoost; SE.aifModelBoost = (open) => baseMB(open) * (open && done('openmodels') ? 1.5 : 1); }

  /* ------------------------------------------------------------ monthly: install base, developers, partner money */
  SE.ecoMonth = function () {
    const S = SE.S; if (!S) return; const E = SE.eco(); if (!SE.ecoOpen()) return; if (!E.since) E.since = S.day;
    const types = SE.ecoBaseTypes(); let add = 0;
    (S.products || []).forEach(p => { const w = types[p.type]; if (!w || !p.hist || !p.hist.length) return; const h = p.hist[p.hist.length - 1]; if (h.d > S.day - 32) add += (h.units || 0) * w; });
    E.base = E.base * (1 - 1 / 60) + add;                       // cards live ~5 years
    const tgt = SE.ecoDevTarget(); E.devs += (tgt - E.devs) * 0.04;
    E.hist.push({ d: S.day, base: E.base, devs: E.devs, moat: SE.ecoMoat() }); if (E.hist.length > 240) E.hist.shift();
  };
  SE.partnerIncome = () => { const E = SE.S && SE.S.eco; if (!E) return 0; return SE.PARTNERS.reduce((s, p) => s + (E.partners[p.id] && p.inc ? p.inc * infl() / infl(p.from) : 0), 0); };
  const baseProd = SE.productsMonth;
  SE.productsMonth = function () {
    const o = baseProd ? baseProd() : { rev: 0, cogs: 0 };
    const inc = SE.partnerIncome(); SE.S._ptnInc = inc; if (inc > 0) { o.rev += inc; SE.S.eco.lastInc = inc; }
    return o;
  };
  const prevAfter = SE.afterMonth;
  SE.afterMonth = function () {
    const r = prevAfter ? prevAfter.apply(this, arguments) : undefined; SE.ecoMonth();
    // tag this month's books with the AI factory and partner money (already inside rev / cogs) so Finance can show them
    const S = SE.S, h = S.hist[S.hist.length - 1], a = S.aif && S.aif.hist && S.aif.hist[S.aif.hist.length - 1];
    if (h && h.d === S.day) { if (a && a.d === S.day) { h.aifRev = a.rev; h.aifCost = a.rev - a.profit; } if (S._ptnInc) h.ptnInc = S._ptnInc; }
    S._ptnInc = 0;
    return r;
  };

  // news once when CUDA is researched (the big decision)
  const baseDone = SE.onResearchDone;
  SE.onResearchDone = function (rr, ok) {
    const r = baseDone ? baseDone.apply(this, arguments) : undefined;
    if (ok && rr && rr.id === 'cuda') { const E = SE.eco(); E.since = SE.S.day; SE.news('CUDA LAUNCHED: open the 🧩 Ecosystem tab. You chose to put CUDA on every GPU (like NVIDIA): cards cost about 30% more at first, but every gamer can become a developer. You can switch it to pro cards only.', 'good'); }
    return r;
  };

  /* ------------------------------------------------------------ REAL reference data for the UI */
  // [year, architecture, flagship chip, process, transistors (billions), key idea]
  SE.NV_GENS = [
    [2006, 'Tesla', 'G80 (GeForce 8800 GTX)', '90 nm', 0.681, 'Unified shaders: 128 identical cores that can run any maths. First GPU with CUDA.'],
    [2010, 'Fermi', 'GF100', '40 nm', 3.0, 'Real caches (L1 + L2) and ECC memory: GPUs good enough for supercomputers.'],
    [2012, 'Kepler', 'GK110 (Tesla K20)', '28 nm', 7.1, 'Powered the Titan supercomputer; the year AlexNet ran on two GTX 580 gaming cards.'],
    [2014, 'Maxwell', 'GM200', '28 nm', 8.0, 'Same factory process, about 2x performance per watt from better design alone.'],
    [2016, 'Pascal', 'GP100 (Tesla P100)', '16 nm FinFET', 15.3, 'First HBM2 memory and first NVLink. DGX-1 "AI supercomputer in a box".'],
    [2017, 'Volta', 'GV100 (Tesla V100)', '12 nm', 21.1, '640 Tensor Cores: matrix maths units for AI. 815 mm², near the reticle limit.'],
    [2018, 'Turing', 'TU102 (RTX 2080 Ti)', '12 nm', 18.6, 'RT cores for real-time ray tracing and DLSS AI upscaling.'],
    [2020, 'Ampere', 'GA100 (A100)', '7 nm', 54.2, 'TF32 numbers, sparsity, one GPU split into 7 (MIG). GA102 gaming chip: 28.3B on Samsung 8 nm.'],
    [2022, 'Hopper', 'GH100 (H100)', 'TSMC 4N', 80, 'FP8 Transformer Engine, HBM3, NVLink 900 GB/s. The chip that trained the ChatGPT era.'],
    [2022, 'Ada Lovelace', 'AD102 (RTX 4090)', 'TSMC 4N', 76.3, 'DLSS 3 frame generation for games.'],
    [2024, 'Blackwell', 'B200 / GB200', 'TSMC 4NP', 208, 'Two reticle-size dies joined at 10 TB/s, FP4, NVLink 5 (1.8 TB/s), NVL72 racks.'],
    [2025, 'Blackwell Ultra', 'B300 / GB300', 'TSMC 4NP', 208, 'More FP4 compute and 288 GB of HBM3E per GPU for reasoning models.'],
    [2026, 'Rubin', 'Rubin + Vera CPU', 'TSMC 3 nm', 336, 'HBM4, 88-core Vera CPU, 260 TB/s NVLink per rack, liquid cooled, no cables in the tray. Announced figures.', 1],
    [2027, 'Rubin Ultra', 'Kyber rack', 'TSMC 3 nm', null, '144 GPU packages in one NVLink domain, 800 V DC power. Roadmap.', 1],
    [2028, 'Feynman', 'Rosa CPU + LP40', 'EST', null, 'Next generation named at GTC 2026. Roadmap only.', 1]
  ];
  SE.FAB_STEPS = [
    ['Sand → silicon', 'Quartzite is refined to 99.9999999% pure silicon, melted and pulled into one big crystal (an ingot), then sliced into 300 mm wafers about 0.75 mm thick. A bare wafer costs about $100.'],
    ['Deposit', 'Add a very thin layer of material (oxide insulator, metal) on top of the whole wafer.'],
    ['Photoresist', 'Spin a light-sensitive liquid over the wafer and bake it.'],
    ['Lithography', 'Shine light through a photomask (6 × 6 inch, about $300,000 each); optics shrink the pattern 4x onto the wafer. A modern CPU needs about 80 masks.'],
    ['Develop + etch', 'Wash away the exposed resist, then a plasma eats the material where there is no resist.'],
    ['Implant', 'Fire dopant ions (about 1 per 10,000 silicon atoms) into the transistor regions, then heat (anneal) to fix them.'],
    ['Metal + CMP', 'Fill the trenches with copper, then grind the wafer perfectly flat (chemical mechanical planarization). Repeat for about 17 metal layers of wiring.'],
    ['Clean + inspect', 'Between almost every step the wafer is cleaned and measured with electron microscopes. In all about 940 steps and 3 months.'],
    ['Wafer test + binning', 'Every die is tested. Dies with broken cores are sold as cheaper models (i9 → i7 → i5), the same way an RTX 3080 is a 3090 die with some parts switched off.'],
    ['Packaging', 'Cut the dies, flip them onto an interposer or substrate, add a heat spreader; AI GPUs sit next to HBM stacks on a CoWoS interposer.'],
    ['Racks', 'For AI: chips go into trays, trays into a liquid-cooled rack of about 1.3 million parts and 2-3 tonnes, joined by NVLink switch trays.']
  ];
  SE.NV_VIDEOS = [
    ['How Are Microchips Made?', 'Branch Education', 'https://www.youtube.com/watch?v=dX9CGRZwD-w', 'Transcript read: 940 steps, 80 masks, 3 months per wafer, binning. Used in 🏭 Manufacturing.'],
    ['The $200M Machine That Prints Microchips (EUV)', 'Branch Education', 'https://www.youtube.com/watch?v=B2482h_TNwg', 'Used for the High-NA EUV research card.'],
    ['How Do Graphics Cards Work?', 'Branch Education', 'https://www.youtube.com/watch?v=h9Z4oGN89MU', 'GPU cores, Tensor and RT cores, binning (no transcript available to read).'],
    ['NVIDIA Blackwell: The Journey From Die to Data Center', 'NVIDIA', 'https://www.youtube.com/watch?v=1la6fMl7xNA', 'Wafer → CoWoS → tray → rack: see the 🛠️ Assemble tab.'],
    ['GTC March 2024 keynote: Blackwell', 'NVIDIA', 'https://www.youtube.com/watch?v=Y2F8yisiS6E', 'Press release read: 208B transistors, 10 TB/s die link, FP4, NVL72.'],
    ['GTC Washington D.C. keynote (28 Oct 2025)', 'NVIDIA', 'https://www.youtube.com/watch?v=lQHK61IDFH4', 'Transcript read earlier: the 🏭 AI Factory tab.'],
    ['GTC 2026 keynote (16 Mar 2026)', 'NVIDIA', 'https://stockanalysis.com/stocks/nvda/transcripts/541784-gtc-2026-keynote/', 'Transcript read: CUDA 20 years, Vera Rubin, Groq LPX, Feynman, $1T outlook.'],
    ['GTC Taipei / Computex 2026 keynote', 'NVIDIA', 'https://singjupost.com/nvidia-gtc-taipei-2026-keynote-w-ceo-jensen-huang-transcript/', 'Transcript read: Vera Rubin in full production, HBM4, 45 °C cooling, RTX Spark.'],
    ['Jensen Huang: Lex Fridman Podcast #494', 'Lex Fridman', 'https://lexfridman.com/jensen-huang-transcript/', 'Transcript read: the CUDA bet, install base, extreme co-design.'],
    ['Jensen Huang: Will NVIDIA\'s moat persist?', 'Dwarkesh Patel', 'https://www.dwarkesh.com/p/jensen-huang', 'Transcript read: CUDA moat, GPU vs TPU, CoWoS, energy as the limit.']
  ];

  if (SE.NEWS_1971) SE.NEWS_1971.push(
    ['2006-11-08', 'NVIDIA launches the GeForce 8800 (G80) with CUDA: one programming language for the GPU\'s 128 cores. It raises chip cost sharply; the bet takes a decade to pay off.'],
    ['2012-09-30', 'AlexNet, trained on two NVIDIA GeForce GTX 580 gaming cards with CUDA, wins ImageNet by a huge margin: the deep-learning era begins.'],
    ['2014-09-07', 'NVIDIA releases cuDNN, a library of deep-learning building blocks that every AI framework will use.'],
    ['2017-05-10', 'NVIDIA Volta V100: 21 billion transistors and the first Tensor Cores for AI.'],
    ['2018-08-20', 'NVIDIA GeForce RTX (Turing): real-time ray tracing and DLSS AI upscaling.'],
    ['2022-03-22', 'NVIDIA Hopper H100: 80 billion transistors and an FP8 Transformer Engine.'],
    ['2024-03-18', 'NVIDIA Blackwell at GTC: 208 billion transistors on two dies joined at 10 TB/s; GB200 NVL72 racks act as one GPU.'],
    ['2025-05-19', 'Computex: NVIDIA opens NVLink to other companies\' chips (NVLink Fusion) with MediaTek, Marvell, Qualcomm and Fujitsu.'],
    ['2026-03-16', 'GTC 2026: CUDA turns 20, running on "hundreds of millions" of GPUs with about 1,000 CUDA-X libraries. Jensen sees at least $1 trillion of Blackwell + Rubin demand through 2027 and names Feynman as the next generation.'],
    ['2026-06-01', 'Computex 2026: Vera Rubin is in full production (TSMC 3 nm, HBM4, 45 °C liquid cooling); NVIDIA enters Windows PCs with the Arm-based RTX Spark.']);

  SE.TIPS_EXTRA = (SE.TIPS_EXTRA || []).concat([
    [['CUDA'], 'cuda', 'CUDA: NVIDIA\'s programming platform (2007) that lets ordinary programs run on the GPU\'s thousands of cores. Its huge install base and libraries are NVIDIA\'s "moat".'],
    [['install base', 'installed base'], 'installbase', 'Install base: how many of your chips are in use in the world. More chips → more developers write software for them → more people buy them.'],
    [['moat'], 'moat', 'Moat: something that makes it hard for rivals to steal your customers, like years of software written only for your chips.'],
    [['Tensor Core', 'Tensor Cores'], 'tensorcore', 'Tensor Core: a GPU unit that multiplies small matrices in one step, the core maths of AI (NVIDIA Volta, 2017).'],
    [['DLSS'], 'dlss', 'DLSS: the game is drawn at low resolution and an AI model fills in the missing pixels, so it runs faster at 4K.'],
    [['FP8', 'FP4'], 'fp8', 'FP8 / FP4: floating-point numbers with only 8 or 4 bits. Less precise but much smaller and faster; good enough for most AI maths.'],
    [['CoWoS'], 'cowos', 'CoWoS (Chip on Wafer on Substrate): TSMC packaging that puts a GPU and its HBM stacks side by side on a silicon interposer.'],
    [['reticle limit'], 'reticle', 'Reticle limit: the largest area a lithography machine can print in one shot, about 26 × 33 mm (858 mm²).'],
    [['High-NA'], 'highna', 'High-NA EUV: an EUV machine with bigger mirrors (numerical aperture 0.55 vs 0.33) that prints smaller lines in one exposure.'],
    [['backside power'], 'bspd', 'Backside power delivery: the power wires go under the transistors (on the back of the wafer), leaving the front for signals.'],
    [['LPU'], 'lpu', 'LPU (language processing unit, Groq): an inference chip that keeps the model in fast on-chip SRAM for very low latency.']
  ]);
})(window.SE);
