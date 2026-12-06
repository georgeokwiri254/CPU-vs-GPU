/* ============================================================================
 * SILICON EMPIRE - tiny BM25 search for the AI teacher's library (no dependencies).
 *  Used in the page (game's own texts) and in the desktop main process (books +
 *  Wikipedia, see desktop/kb.js). KB.index(docs, fieldsFn) -> index; KB.search(ix, q, k).
 * ==========================================================================*/
(function (root) {
  const STOP = new Set(('a an the and or but if then than so of to in on at by for with from into onto over under about as is are was were be been being it its this that these those ' +
    'there here what which who whom whose why how when where do does did done can could should would may might must will shall not no yes you your we our they their he she his her them i me my ' +
    'also very more most much many such any some each every other another same just only own both few all per via vs etc use used using make made way like get got one two').split(' '));
  function stem(w) {
    if (w.length > 5 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
    if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3);
    if (w.length > 4 && w.endsWith('ed')) return w.slice(0, -2);
    if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is')) return w.slice(0, -1);
    return w;
  }
  function tokens(text) {
    const out = []; const m = String(text || '').toLowerCase().match(/[a-z0-9][a-z0-9\-\.]*[a-z0-9]|[a-z0-9]/g) || [];
    for (let w of m) { w = w.replace(/\.+$/, ''); if (w.length < 2 || STOP.has(w)) continue; out.push(stem(w)); if (w.includes('-')) w.split('-').forEach(p => { if (p.length > 1 && !STOP.has(p)) out.push(stem(p)); }); }
    return out;
  }
  function index(docs, fields) {
    const post = new Map(), len = new Float32Array(docs.length); let total = 0;
    docs.forEach((d, i) => {
      const t = tokens(fields ? fields(d) : d.text), tf = new Map();
      t.forEach(w => tf.set(w, (tf.get(w) || 0) + 1));
      len[i] = t.length; total += t.length;
      tf.forEach((c, w) => { let p = post.get(w); if (!p) post.set(w, p = []); p.push(i, c); });
    });
    return { docs, post, len, avg: total / Math.max(1, docs.length), N: docs.length };
  }
  // BM25 (k1 1.2, b 0.75). opts.filter(doc) skips docs; opts.boost(doc) multiplies the score.
  function search(ix, q, k, opts) {
    opts = opts || {}; const qt = [...new Set(tokens(q))], sc = new Map(), hits = new Map();
    for (const w of qt) {
      const p = ix.post.get(w); if (!p) continue;
      const df = p.length / 2, idf = Math.log(1 + (ix.N - df + 0.5) / (df + 0.5));
      for (let j = 0; j < p.length; j += 2) {
        const i = p[j], tf = p[j + 1], norm = tf * 2.2 / (tf + 1.2 * (0.25 + 0.75 * ix.len[i] / ix.avg));
        sc.set(i, (sc.get(i) || 0) + idf * norm); hits.set(i, (hits.get(i) || 0) + idf);
      }
    }
    // coverage: passages that contain more of the question's (rare) words rank higher
    const qIdf = qt.reduce((a, w) => { const p = ix.post.get(w); return a + (p ? Math.log(1 + (ix.N - p.length / 2 + 0.5) / (p.length / 2 + 0.5)) : 0); }, 0) || 1;
    let res = [];
    sc.forEach((s, i) => { s *= 0.4 + 0.6 * (hits.get(i) / qIdf); const d = ix.docs[i]; if (opts.filter && !opts.filter(d)) return; res.push([s * (opts.boost ? opts.boost(d) : 1), i]); });
    res.sort((a, b) => b[0] - a[0]);
    // diversity: at most opts.perSource passages from the same book / article
    const per = opts.perSource || 2, seen = new Map(), out = [];
    for (const [s, i] of res) {
      const d = ix.docs[i], key = d.book || d.title || d.id || i, n = seen.get(key) || 0;
      if (n >= per) continue; seen.set(key, n + 1); out.push(Object.assign({ score: +s.toFixed(3) }, d));
      if (out.length >= (k || 6)) break;
    }
    return out;
  }
  const KB = { tokens, index, search };
  if (typeof module !== 'undefined' && module.exports) module.exports = KB; else root.KB = KB;
})(typeof window !== 'undefined' ? window : globalThis);
