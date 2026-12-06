/* ============================================================================
 * SILICON EMPIRE - 🏋️ faster AI model training (DOM-free; after aifceo.js, also in headless_test).
 *  Research cat 'AI factory' (lab 'AI training'): REAL techniques and years; the size of each
 *  effect is SIM. They cut training days (SE.aifTrainDays) and cost (wraps SE.aifTrainCost),
 *  and some make newly trained models stronger (SE.aifModelQuality, applied when a model finishes).
 * ==========================================================================*/
(function (SE) {
  const done = (id) => !!(SE.S && SE.S.research && SE.S.research[id] && SE.S.research[id].state === 'done');
  const R = (o) => { if (SE.RESEARCH.some(r => r.id === o.id)) return; o.cat = 'AI factory'; o.lab = 'AI training'; o.eff = o.eff || {}; o.diff = o.diff || 'Hard'; SE.RESEARCH.push(o); };
  // [id, days ×, cost ×, model strength ×]
  SE.TRAIN_FX = {
    tr_mixed: [0.75, 0.8, 1], tr_parallel: [0.7, 1, 1], tr_moe: [1, 0.7, 1.1], tr_flash: [0.8, 0.9, 1],
    tr_chinchilla: [1, 0.8, 1.1], tr_fp8: [0.75, 0.75, 1], tr_distill: [1, 0.7, 1.1], tr_fp4: [0.7, 0.8, 1], tr_auto: [0.7, 0.7, 1.05]
  };
  R({ id: 'tr_mixed', name: 'Mixed-precision training (FP16 + loss scaling)', cost: 300000000, rp: 150000, days: 150, eng: 8, p: 0.7, year: 2017, req: ['aif_core'],
    principle: 'Do most of the training maths with 16-bit numbers (half the memory, and Tensor Cores run them several times faster) but keep a 32-bit master copy of the weights, and multiply the error signal ("loss scaling") so tiny gradients do not round to zero. Paper by NVIDIA and Baidu researchers, 2017 (Micikevicius et al.).',
    gain: 'Model training: days ×0.75, cost ×0.8.', apps: 'Every modern AI training run' });
  R({ id: 'tr_parallel', name: 'Model parallelism at scale (Megatron-LM, ZeRO)', cost: 700000000, rp: 250000, days: 180, eng: 10, p: 0.65, year: 2019, req: ['tr_mixed', 'aif_nvlink'],
    principle: 'A model too big for one GPU is cut into pieces: each layer\'s matrices are split across GPUs joined by NVLink (tensor parallelism, NVIDIA Megatron-LM 2019), layers are spread along a pipeline, and the optimizer memory is shared out instead of copied on every GPU (Microsoft ZeRO / DeepSpeed, 2019-20). Thousands of GPUs then work on ONE model.',
    gain: 'Model training: days ×0.7 (many more GPUs per job).', apps: 'Training models with billions of parameters' });
  R({ id: 'tr_moe', name: 'Mixture of experts (sparse models)', cost: 900000000, rp: 300000, days: 180, eng: 10, p: 0.6, year: 2021, req: ['tr_parallel'],
    principle: 'Split the network into many "experts" and let a small router send each token to only one or two of them. The model can hold far more knowledge while each token uses only a small part of it, so training and answering cost much less. Google GShard (2020) and Switch Transformer (2021); later DeepSeek-V3 and many frontier models.',
    gain: 'Model training cost ×0.7; new models 10% stronger.', apps: 'Frontier language models' });
  R({ id: 'tr_flash', name: 'FlashAttention (memory-aware attention)', cost: 500000000, rp: 200000, days: 150, eng: 8, p: 0.7, year: 2022, req: ['tr_mixed'],
    principle: 'Attention compares every word with every other word. FlashAttention (Tri Dao et al., Stanford, 2022) computes it in small tiles that stay in the GPU\'s fast on-chip SRAM instead of writing a giant table to HBM, so it runs 2-4x faster and its memory grows only linearly with text length. The slow part was moving data, not the maths.',
    gain: 'Model training: days ×0.8, cost ×0.9.', apps: 'Long-context models' });
  R({ id: 'tr_chinchilla', name: 'Compute-optimal scaling (Chinchilla)', cost: 600000000, rp: 220000, days: 150, eng: 8, p: 0.7, year: 2022, req: ['tr_parallel'],
    principle: 'For a fixed compute budget, train a smaller model on much more data. DeepMind\'s Chinchilla (March 2022): 70 billion parameters trained on 1.4 trillion tokens beat the 280-billion-parameter Gopher trained with the same compute (about 20 tokens of text per parameter).',
    gain: 'Model training cost ×0.8; new models 10% stronger.', apps: 'Planning every large training run' });
  R({ id: 'tr_fp8', name: 'FP8 training at scale', cost: 1500000000, rp: 450000, days: 200, eng: 12, p: 0.6, year: 2024, req: ['tr_flash', 'tr_moe'],
    principle: 'Train with 8-bit floating-point numbers, using per-block scale factors so values stay in range. FP8 formats were proposed by NVIDIA, Arm and Intel (2022) and built into Hopper\'s Transformer Engine; DeepSeek-V3 (Dec 2024), a 671-billion-parameter MoE model, was trained in FP8 for about 2.8 million H800 GPU-hours (about $5.6 million of rented compute).',
    gain: 'Model training: days ×0.75, cost ×0.75.', apps: 'Frontier models on Hopper and Blackwell' });
  R({ id: 'tr_distill', name: 'Distillation and synthetic data', cost: 1200000000, rp: 380000, days: 180, eng: 10, p: 0.65, year: 2025, req: ['tr_chinchilla'],
    principle: 'A big "teacher" model writes examples and answers that a smaller "student" model learns from (distillation, Hinton et al. 2015). In 2025 DeepSeek released small models distilled from its R1 reasoning model, and labs train on large amounts of model-written (synthetic) data checked by verifiers. Jensen Huang: "data is now limited by compute".',
    gain: 'Model training cost ×0.7; new models 10% stronger.', apps: 'Small, cheap, capable models' });
  R({ id: 'tr_fp4', name: '4-bit pretraining (NVFP4)', cost: 2500000000, rp: 650000, days: 220, eng: 14, p: 0.55, year: 2026, req: ['tr_fp8'],
    principle: 'Pretrain with 4-bit numbers on Blackwell. NVIDIA (Sept 2025) trained a 12-billion-parameter model on 10 trillion tokens in NVFP4 with accuracy close to FP8, using 16-number blocks with their own scale factor, random Hadamard transforms and stochastic rounding, and keeping about 15% of layers in 16-bit.',
    gain: 'Model training: days ×0.7, cost ×0.8.', apps: 'Next-generation pretraining' });
  R({ id: 'tr_auto', name: 'FUTURE: AI-designed training runs', cost: 6000000000, rp: 1500000, days: 260, eng: 16, p: 0.45, year: 2029, req: ['tr_fp4', 'tr_distill'], diff: 'Extreme',
    principle: 'EST: AI agents plan data mixes, model shapes and hyper-parameters, watch training and fix problems automatically, so fewer runs are wasted. Already partly done with automated hyper-parameter search; the full version is a forecast.',
    gain: 'Model training: days ×0.7, cost ×0.7; new models 5% stronger.', apps: 'Every AI lab' });

  const prod = (k) => Object.keys(SE.TRAIN_FX).reduce((m, id) => done(id) ? m * SE.TRAIN_FX[id][k] : m, 1);
  SE.aifTrainSpeed = () => prod(0);           // days multiplier
  SE.aifTrainCostMult = () => prod(1);
  SE.aifModelQuality = () => prod(2);
  SE.aifTrainDays = (m) => Math.max(10, Math.round(m.days * SE.aifTrainSpeed()));
  const baseCost = SE.aifTrainCost;
  SE.aifTrainCost = (m) => Math.round(baseCost(m) * SE.aifTrainCostMult());
  // a model that finishes gets the strength of the techniques known when it was trained
  const baseDay = SE.dailyPeople;
  SE.dailyPeople = function () {
    const A = SE.S && SE.S.aif, n = A && A.models ? A.models.length : 0;
    const r = baseDay ? baseDay.apply(this, arguments) : undefined;
    if (A && A.models && A.models.length > n) { const q = SE.aifModelQuality(); A.models.slice(n).forEach(m => { if (!m.q) { m.q = q; m.w *= q; } }); }
    return r;
  };
  SE.TR_LIKE = {
    tr_mixed: 'writing rough notes in pencil (fast) but keeping one clean master copy in ink, so mistakes never add up.',
    tr_parallel: 'a huge jigsaw: one person cannot hold it, so 1,000 people each assemble a section at the same time and keep talking at the edges.',
    tr_moe: 'a hospital of specialists: a receptionist sends each patient to the one or two doctors who fit, instead of every doctor seeing everyone.',
    tr_flash: 'cooking in small batches on the counter instead of walking to the store room for every ingredient.',
    tr_chinchilla: 'a student who reads more books instead of growing a bigger brain: for the same study time, more reading wins.',
    tr_fp8: 'measuring in centimetres instead of micrometres: precise enough for the job and far quicker.',
    tr_distill: 'a master chef writing a cookbook so an apprentice can cook nearly as well in a much smaller kitchen.',
    tr_fp4: 'sketching with a thick marker: few shades, but a clever scale on each small patch keeps the picture right.',
    tr_auto: 'a self-driving study plan that notices you are stuck and changes the lesson before you waste a week.'
  };
  SE.TIPS_EXTRA = (SE.TIPS_EXTRA || []).concat([
    [['mixed precision', 'mixed-precision'], 'mixedprec', 'Mixed precision: training with 16-bit (or 8-bit) numbers for speed while keeping a 32-bit master copy of the weights for accuracy.'],
    [['mixture of experts', 'MoE'], 'moe', 'Mixture of experts (MoE): a model made of many expert sub-networks; a router sends each token to only a few, so most of the model rests for each token.'],
    [['FlashAttention'], 'flashattn', 'FlashAttention: a way to compute attention in small tiles inside the GPU\'s fast on-chip memory, 2-4x faster than the usual way (2022).'],
    [['distillation', 'distilled'], 'distill', 'Distillation: a small "student" model learns from the answers of a big "teacher" model.']
  ]);
})(window.SE);
