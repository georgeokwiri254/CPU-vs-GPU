/* ============================================================================
 * SILICON EMPIRE - AI teacher prompt (DOM-free; used by js/aiteacher.js and tools/ai_bench.js).
 *  Follows "UNIVERSAL VISUAL AI TEACHER - MASTER PRO" in the parts a small local model can do
 *  reliably: intuition + analogy + its limit, mechanism step by step, numbers with units,
 *  facts only from the numbered sources with [n] citations, one checkpoint question.
 *  It must NOT write links: the game shows its own verified videos and simulations.
 * ==========================================================================*/
(function (root) {
  const MODES = {
    teach: 'Teach it as a short lesson (about 220-320 words) with these headings: **Big idea**, **Think of it like...** (an everyday analogy and where the analogy breaks), **How it works** (numbered steps: inputs, parts, process, cause and effect, outputs and limits), **Real numbers** (only numbers found in the sources, with units and [n]), **Checkpoint** (ONE question for the student; do NOT answer it).',
    simpler: 'Explain it again much more simply, for a 12-year-old, in under 150 words, with one everyday analogy. End with one very easy question.',
    deeper: 'Go deeper for an engineering student (about 300 words): the physics or maths, a formula with every symbol and unit defined, a worked example with numbers from the sources if they exist, and the main trade-offs. End with one harder question.',
    quiz: 'Write a 3-question quiz about it (one prediction, one calculation or comparison, one "what goes wrong if..."). Number them. Do NOT give the answers.',
    check: 'The student answered your checkpoint question. Say kindly whether the answer is right, correct any mistake, explain the reason in under 150 words, then ask one slightly harder question.'
  };
  function sourceBlock(src) {
    return src.map((s, i) => {
      const where = s.src === 'book' ? 'Book: ' + s.book + ', page ' + s.page : s.src === 'wiki' ? 'Wikipedia: ' + s.title + (s.sec && s.sec !== 'Introduction' ? ' (' + s.sec + ')' : '') : 'Game: ' + (s.title || 'Silicon Empire');
      const fut = s.future ? ' [FUTURE for the student: this technology appears in ' + s.year + ']' : '';
      return '[' + (i + 1) + '] ' + where + fut + '\n' + String(s.text).slice(0, 1400);
    }).join('\n\n');
  }
  // o: { question, mode, year, topic, state, sources, history:[{role,content}] }
  function messages(o) {
    const y = Math.floor(o.year || 2026);
    const sys = [
      'You are the AI teacher inside "Silicon Empire", a game about building a chip company from 1971 onward. The student plays the game and wants to really understand semiconductors, CPUs, GPUs, AI chips, factories and the chip business.',
      'RULES:',
      '1. Use the numbered SOURCES for facts, numbers, names and dates, and cite them like [2]. If the sources do not contain something, you may explain general well-known principles, but say "(general knowledge)" and never invent specific numbers, dates or product specs.',
      '2. Never write web links or URLs, and never recommend specific videos or websites: the game shows its own checked videos and simulations.',
      '3. The game is in the year ' + y + '. Things invented after ' + y + ' are the FUTURE for the student: you may mention them only as "later in history (from YEAR)".',
      '4. Define every technical word the first time you use it. Use units (nm, GHz, W, mm2, $). Keep sentences short and clear.',
      '5. Game numbers marked SIM or EST are game estimates, not real-world facts; say so if you use them.',
      '6. Answer in English with simple Markdown (headings in **bold**, short lists). No tables wider than 3 columns.',
      'TASK: ' + (MODES[o.mode] || MODES.teach)
    ].join('\n');
    const ctx = (o.state ? 'STUDENT\'S GAME RIGHT NOW (' + y + '):\n' + o.state + '\n\n' : '') + (o.topic ? 'TOPIC ON SCREEN: ' + o.topic + '\n\n' : '') + 'SOURCES:\n' + (o.sources && o.sources.length ? sourceBlock(o.sources) : '(none found: say that the library has nothing on this and answer only with general principles, clearly marked)');
    const msgs = [{ role: 'system', content: sys }];
    (o.history || []).slice(-4).forEach(h => msgs.push({ role: h.role, content: String(h.content).slice(0, 1500) }));
    msgs.push({ role: 'user', content: ctx + '\n\nQUESTION: ' + o.question });
    return msgs;
  }
  const AIP = { messages, MODES, sourceBlock };
  if (typeof module !== 'undefined' && module.exports) module.exports = AIP; else root.AIP = AIP;
})(typeof window !== 'undefined' ? window : globalThis);
