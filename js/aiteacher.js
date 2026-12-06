/* ============================================================================
 * SILICON EMPIRE - 🤖 AI teacher (PC only: needs the desktop app + Ollama on this PC).
 *  Ask anything; answers are grounded in 3 libraries and cite them [n]:
 *   1. the game itself (research cards, glossary, Chip School, part guide, GPU generations,
 *      manufacturing steps, partners, history) - built here from SE data, filtered by game year;
 *   2. your books (game/books -> kb/books.jsonl, tools/kb_books.py) and
 *   3. Wikipedia (kb/wiki.jsonl, tools/kb_wiki.js) - both searched in the main process.
 *  Uses js/kbsearch.js (BM25) and js/aiprompt.js (the teaching prompt). Loaded after tips.js.
 * ==========================================================================*/
(function () {
  const D = window.desktop, U = window.UI, H = U && U.h;
  if (!D || !D.aiStatus || !U) return;            // phone / browser build: no AI teacher
  const esc = H.esc;
  const st = document.createElement('style');
  st.textContent = `#aiBtn{position:fixed;right:18px;bottom:58px;z-index:60;border:1px solid var(--acid);background:#07100b;color:var(--acid);border-radius:22px;padding:8px 14px;font:700 13px var(--f-body,inherit);cursor:pointer;box-shadow:0 0 14px rgba(182,255,0,.25)}
#aiBtn:hover{background:#0d1d12}
#aiDrawer{position:fixed;top:70px;right:0;bottom:46px;width:min(520px,100vw);z-index:61;background:#05080c;border-left:1px solid rgba(182,255,0,.4);box-shadow:-10px 0 30px rgba(0,0,0,.6);display:none;flex-direction:column}
#aiDrawer.on{display:flex}#aiDrawer header{display:flex;gap:8px;align-items:center;padding:10px 12px;border-bottom:1px solid #16212c}
#aiDrawer header h3{margin:0;flex:1;font:800 13px var(--f-head);letter-spacing:.06em;color:var(--acid)}
#aiDrawer select,#aiDrawer textarea{background:#0b1118;color:var(--text,#dfe);border:1px solid #1d2a38;border-radius:8px;padding:6px 8px;font:inherit}
#aiTopic{padding:6px 12px;font-size:12px;color:var(--muted);border-bottom:1px solid #10161d}#aiTopic b{color:var(--cyan,#00E5FF)}
#aiLog{flex:1;overflow:auto;padding:10px 12px}#aiLog .q{margin:12px 0 6px;color:var(--cyan,#00E5FF);font-weight:700}
#aiLog .a{line-height:1.5;font-size:14px}#aiLog .a h5{margin:10px 0 4px;color:var(--acid);font-size:13px;letter-spacing:.03em}#aiLog .a ul,#aiLog .a ol{margin:4px 0 4px 18px;padding:0}
#aiLog .a sup{color:var(--acid);cursor:pointer;font-weight:700}#aiLog .think{font-size:12px;color:var(--muted);border-left:2px solid #2a3a4a;padding-left:8px;margin:4px 0;max-height:120px;overflow:auto;white-space:pre-wrap}
#aiLog .srcs{margin:8px 0 4px;font-size:12px;color:var(--muted)}#aiLog .srcs div{padding:2px 0}#aiLog .srcs div.hl{color:#fff;background:rgba(182,255,0,.12)}#aiLog .srcs i{font-style:normal;color:var(--acid)}
#aiLog .meta{font-size:11px;color:#5b6b7b;margin:2px 0 10px}#aiLog .vids{font-size:12px;margin:6px 0}#aiLog .vids a{color:var(--cyan,#00E5FF)}
#aiBar{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px;border-top:1px solid #16212c}#aiBar button{font-size:12px}
#aiIn{display:flex;gap:8px;padding:0 12px 12px}#aiIn textarea{flex:1;height:58px;resize:none}
#aiFoot{font-size:11px;color:#5b6b7b;padding:0 12px 8px}
#aiDrawer .warn{margin:12px;padding:10px;border:1px solid var(--gold,#FFC940);border-radius:8px;color:var(--gold,#FFC940);font-size:13px}`;
  document.head.appendChild(st);

  /* ---------------------------------------------------------- library 1: the game's own texts */
  const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
  let gameIx = null;
  function gameDocs() {
    const docs = [], add = (title, text, year, kind) => { text = strip(text); if (text.length > 40) docs.push({ src: 'game', title, text: text.slice(0, 1600), year: year || 0, kind }); };
    (SE.RESEARCH || []).forEach(r => add('Research: ' + r.name, r.principle + ' In the game: ' + (r.gain || '') + ' Used for: ' + (r.apps || ''), r.year, 'research'));
    Object.entries(SE.GLOSSARY || {}).forEach(([k, t]) => add('Glossary: ' + String(t).split(':')[0].slice(0, 60), t, 0, 'glossary'));
    Object.entries(SE.COMPONENTS || {}).forEach(([k, c]) => add('Board part: ' + c.name, (c.beginner || '') + ' ' + (c.advanced || ''), 0, 'part'));
    if (U.PART_GUIDE) Object.entries(U.PART_GUIDE).forEach(([k, g]) => add('Part guide: ' + k.toUpperCase(), [g.one, 'Like: ' + g.like, 'Limit: ' + g.limit, g.real, (g.steps || []).map(s => s[1]).join(' ')].join(' '), 0, 'part'));
    if (U.SCHOOL) U.SCHOOL.forEach(l => { try { add('Chip School: ' + l.t, typeof l.body === 'function' ? l.body() : l.body, 0, 'school'); } catch (e) { } });
    (SE.NV_GENS || []).forEach(g => add('NVIDIA ' + g[1] + ' (' + g[0] + ')', g[2] + ', ' + g[3] + ', ' + (g[4] ? g[4] + ' billion transistors. ' : '') + g[5], g[0], 'gen'));
    (SE.FAB_STEPS || []).forEach((s, i) => add('Chip making step ' + (i + 1) + ': ' + s[0], s[1], 0, 'fab'));
    (SE.PARTNERS || []).forEach(p => add('Partner: ' + p.name, p.real + ' ' + p.what, p.from, 'partner'));
    (SE.SWHIST || []).forEach(e => add('History: ' + e.t, (e.b || '') + ' ' + (e.x || ''), e.y, 'history'));
    (SE.AIF_HIST || []).forEach(e => add('AI history: ' + e.t, e.b, Math.floor(e.y), 'history'));
    (SE.NEWS_1971 || []).forEach(n => add('News ' + n[0], n[1], +n[0].slice(0, 4), 'news'));
    return docs;
  }
  function searchGame(q, y, k) {
    if (!gameIx) gameIx = KB.index(gameDocs(), d => d.title + ' ' + d.title + ' ' + d.text);
    return KB.search(gameIx, q, k, { perSource: 1, filter: d => !d.year || d.year <= y + 0.5 || d.kind === 'research' || d.kind === 'gen', boost: d => d.year > y ? 0.5 : 1 })
      .map(d => Object.assign(d, { future: d.year > y }));
  }

  /* ---------------------------------------------------------- what the student is looking at + their game */
  function topic() {
    if (U.tab === 'research' && U.teachR) { const r = SE.RESEARCH.find(x => x.id === U.teachR); if (r) return r.name; }
    if (U.tab === 'ecosys' && U.ecoSel) { const el = document.querySelector(`#view-ecosys [data-eco="${U.ecoSel}"]`); if (el) return strip(el.querySelector('h4,b,td:nth-child(2)') ? (el.querySelector('h4') || el.querySelector('b') || el).textContent : el.textContent).slice(0, 80); }
    if (U.sel && U.sel.id && SE.COMPONENTS && SE.COMPONENTS[U.sel.id]) return SE.COMPONENTS[U.sel.id].name;
    const tb = document.querySelector('#tabs [data-tab="' + U.tab + '"] small'); return tb ? 'the ' + tb.textContent + ' screen' : '';
  }
  function gameState() {
    const S = SE.S; if (!S) return '';
    const f = (v) => SE.fmt$ ? SE.fmt$(v) : Math.round(v);
    const lines = ['Company: ' + S.company + ', cash ' + f(S.cash) + '.'];
    try { lines.push('Main chip: ' + S.cpu.name + ', ' + S.cpu.bits + '-bit, ' + (SE.fmtHz ? SE.fmtHz(SE.clockKHz()) : '') + ', ' + Math.round(S.cpu.transistors).toLocaleString('en-US') + ' transistors, feature size ' + (S.cpu.featureUm * 1000).toFixed(0) + ' nm, score ' + Math.round(SE.myScore()) + ' (SIM).'); } catch (e) { }
    try { const r = (SE.rivalsNow ? SE.rivalsNow() : []).sort((a, b) => SE.scoreOf(b) - SE.scoreOf(a))[0]; if (r) lines.push('Best rival chip on sale: ' + r.name + ' (score ' + Math.round(SE.scoreOf(r)) + ', SIM).'); } catch (e) { }
    const pr = (S.products || []).map(p => p.name).slice(0, 8); if (pr.length) lines.push('Product lines: ' + pr.join(', ') + '.');
    const act = (S.active || []).map(a => (SE.RESEARCH.find(r => r.id === a.id) || {}).name).filter(Boolean); if (act.length) lines.push('Researching now: ' + act.join(', ') + '.');
    if (S.eco && SE.ecoOpen && SE.ecoOpen()) lines.push('Developer ecosystem: ' + Math.round(S.eco.devs).toLocaleString('en-US') + ' developers, moat ' + Math.round(SE.ecoMoat() * 100) + '/100 (SIM).');
    return lines.join('\n');
  }

  /* ---------------------------------------------------------- UI */
  const A = U.ai = U.ai || { turns: [], model: null, think: true, busy: null, topicOn: true };
  try { const s = JSON.parse(localStorage.getItem('se_ai') || '{}'); if (s.model) A.model = s.model; if (s.think === false) A.think = false; } catch (e) { }
  const save = () => { try { localStorage.setItem('se_ai', JSON.stringify({ model: A.model, think: A.think })); } catch (e) { } };
  const btn = document.createElement('button'); btn.id = 'aiBtn'; btn.textContent = '🤖 AI teacher'; document.body.appendChild(btn);
  const dr = document.createElement('div'); dr.id = 'aiDrawer';
  dr.innerHTML = `<header><h3>🤖 AI TEACHER</h3><select id="aiModel" title="Local model (Ollama)"></select><label class="muted" style="font-size:12px" title="Let the model reason before answering: better for maths, slower"><input type="checkbox" id="aiThink"> think</label><button class="btn sm" id="aiNew" title="New conversation">🗑</button><button class="btn sm" id="aiClose">✕</button></header>
    <div id="aiTopic"></div><div id="aiLog"></div>
    <div id="aiBar"><button class="btn sm acid" data-m="teach">🎓 Explain this</button><button class="btn sm" data-m="simpler">🧒 Simpler</button><button class="btn sm" data-m="deeper">🔬 Deeper</button><button class="btn sm" data-m="quiz">❓ Quiz me</button><button class="btn sm" data-m="check">✍️ Check my answer</button></div>
    <div id="aiIn"><textarea id="aiQ" placeholder="Ask anything: how does EUV work? why did CUDA matter? what limits my clock speed?"></textarea><button class="btn acid" id="aiAsk">Ask</button></div>
    <div id="aiFoot"></div>`;
  document.body.appendChild(dr);
  const $ = (id) => document.getElementById(id), log = $('aiLog');

  async function refreshStatus() {
    const s = await D.aiStatus(), sel = $('aiModel');
    if (!s || !s.ok) { sel.innerHTML = '<option>Ollama not running</option>'; $('aiFoot').innerHTML = '<span style="color:var(--gold)">Ollama is not running. Start the Ollama app (it runs in the system tray), then reopen this panel.</span>'; return false; }
    const names = s.models.map(m => m.name); if (!A.model || !names.includes(A.model)) A.model = names.find(n => /^qwen3:4b/.test(n)) || names.find(n => /qwen3/.test(n)) || names.find(n => /nemotron-3-nano/.test(n)) || names[0];
    sel.innerHTML = s.models.map(m => `<option value="${esc(m.name)}" ${m.name === A.model ? 'selected' : ''}>${esc(m.name)} (${esc(m.params || '')})</option>`).join('');
    const kb = await D.kbInfo();
    $('aiFoot').innerHTML = `Library: <b>${kb.books}</b> books · <b>${kb.articles}</b> Wikipedia articles · the game's own lessons · ${(kb.passages).toLocaleString('en-US')} passages. Runs on your PC with Ollama; nothing is sent online. Wikipedia text: CC BY-SA 4.0.`;
    return true;
  }
  function showTopic() { const t = topic(); A.topic = t; $('aiTopic').innerHTML = t ? `About: <b>${esc(t)}</b> <span class="muted">(what you have open in the game; the buttons below use it)</span>` : 'Ask any chip question.'; }
  function open() { dr.classList.add('on'); showTopic(); refreshStatus(); setTimeout(() => $('aiQ').focus(), 50); }
  btn.onclick = () => dr.classList.contains('on') ? dr.classList.remove('on') : open();
  $('aiClose').onclick = () => dr.classList.remove('on');
  $('aiNew').onclick = () => { A.turns = []; log.innerHTML = ''; };
  $('aiModel').onchange = (e) => { A.model = e.target.value; save(); };
  $('aiThink').checked = A.think; $('aiThink').onchange = (e) => { A.think = e.target.checked; save(); };
  $('aiAsk').onclick = () => { if (A.busy) { D.aiStop(A.busy.id); finish(A.busy, { error: 'stopped' }); return; } const q = $('aiQ').value.trim(); if (q) { $('aiQ').value = ''; ask(q, 'teach'); } };
  $('aiQ').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('aiAsk').click(); } });
  $('aiBar').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-m]'); if (!b || A.busy) return; const m = b.dataset.m, typed = $('aiQ').value.trim();
    if (m === 'check') { if (!typed) { H.toast('Type your answer to the checkpoint question first, then press Check my answer.', 'bad'); return; } $('aiQ').value = ''; ask(typed, 'check'); return; }
    const last = A.turns.filter(t => t.role === 'user').pop();
    const about = typed || (m === 'teach' ? A.topic : (last && last.q) || A.topic); $('aiQ').value = '';
    if (!about) { H.toast('Open something in the game or type a question first.', 'bad'); return; }
    ask(m === 'teach' && !typed ? 'Explain ' + about + '.' : about, m);
  });
  document.addEventListener('click', (e) => { if (dr.classList.contains('on') && !dr.contains(e.target) && e.target !== btn) setTimeout(showTopic, 50); });

  // some models write their reasoning inside <think>…</think> in the answer: hide it
  const clean = (t) => t.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').replace(/^\s+/, '');
  // tiny Markdown: **bold**, headings, lists, [n] citations
  function md(t, n) {
    const lines = esc(t).split('\n'); let out = '', list = null;
    const inline = (s) => s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\[(\d+(?:\s*,\s*\d+)*)\]/g, (m, g) => g.split(',').map(x => { x = x.trim(); return +x >= 1 && +x <= n ? `<sup data-s="${x}">[${x}]</sup>` : `[${x}]`; }).join(''));
    for (let l of lines) {
      const h = l.match(/^\s*(#{1,4})\s+(.*)$/) || l.match(/^\s*\*\*([^*]{2,60})\*\*:?\s*$/);
      const li = l.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
      if (li) { const tag = /^\s*\d/.test(l) ? 'ol' : 'ul'; if (list !== tag) { if (list) out += `</${list}>`; out += `<${tag}>`; list = tag; } out += `<li>${inline(li[1])}</li>`; continue; }
      if (list) { out += `</${list}>`; list = null; }
      if (h) out += `<h5>${inline(h[2] || h[1])}</h5>`; else if (l.trim()) out += `<p>${inline(l)}</p>`;
    }
    if (list) out += `</${list}>`;
    return out;
  }
  function srcLine(s, i) {
    const ic = s.src === 'book' ? '📕' : s.src === 'wiki' ? '🌐' : '🎮';
    const where = s.src === 'book' ? `${esc(s.book)}, p. ${s.page}` : s.src === 'wiki' ? `<a href="${esc(s.url || '')}" target="_blank" rel="noopener">${esc(s.title)}</a>${s.sec && s.sec !== 'Introduction' ? ' · ' + esc(s.sec) : ''} (Wikipedia)` : esc(s.title);
    return `<div data-s="${i + 1}"><i>[${i + 1}]</i> ${ic} ${where}${s.future ? ` <span class="tag est">future: ${s.year}</span>` : ''}</div>`;
  }
  function videosFor(q) {
    const words = (KB.tokens(q) || []).filter(w => w.length > 3);
    return (SE.NV_VIDEOS || []).filter(v => /youtube\.com/.test(v[2]) && words.some(w => (v[0] + ' ' + v[3]).toLowerCase().includes(w))).slice(0, 3);
  }

  let seq = 0;
  async function ask(q, mode) {
    if (A.busy) return;
    if (!A.model) { const ok = await refreshStatus(); if (!ok) return; }
    const y = SE.yearFrac ? SE.yearFrac() : 2026, id = 'ai' + (++seq) + '_' + Date.now();
    const searchQ = (mode === 'check' ? (A.turns.filter(t => t.role === 'user').pop() || {}).q || q : q) + ' ' + (A.topic && A.topicOn ? A.topic : '');
    const box = document.createElement('div');
    box.innerHTML = `<div class="q">🧑‍🎓 ${esc(mode === 'check' ? 'My answer: ' + q : q)}</div><div class="think" style="display:none"></div><div class="a"><span class="muted">Searching the library…</span></div><div class="srcs"></div><div class="vids"></div><div class="meta"></div>`;
    log.appendChild(box); log.scrollTop = log.scrollHeight;
    const T = { id, box, text: '', think: '', q, mode };
    A.busy = T; $('aiAsk').textContent = '■ Stop';
    let ext = [], game = [];
    try { [ext, game] = await Promise.all([D.kbSearch(searchQ, { k: 5, year: Math.floor(y) }), Promise.resolve(searchGame(searchQ, y, 3))]); } catch (e) { }
    const sources = game.concat(ext).slice(0, 8); T.sources = sources;
    box.querySelector('.srcs').innerHTML = sources.length ? '<b>Sources</b>' + sources.map(srcLine).join('') : '<span class="muted">No matching passages in the library.</span>';
    box.querySelector('.a').innerHTML = `<span class="muted">${esc(A.model)} is writing… (Qwen with think on: usually 20-40 s, up to 2 min for hard questions; Nemotron with think off: 6-10 s but less accurate)</span>`;
    const hist = []; A.turns.slice(-4).forEach(t => hist.push({ role: t.role, content: t.content }));
    const msgs = AIP.messages({ question: q, mode, year: y, topic: A.topicOn ? A.topic : '', state: gameState(), sources, history: hist });
    D.aiChat(id, { model: A.model, messages: msgs, think: !!A.think, options: { temperature: 0.3, num_ctx: 8192, num_predict: A.think ? 4000 : 1200 }, keep_alive: '15m' });
    A.turns.push({ role: 'user', content: (mode === 'check' ? 'My answer to your checkpoint: ' : '') + q, q: mode === 'check' ? null : q });
  }
  function finish(T, s) {
    if (A.busy !== T) return; A.busy = null; $('aiAsk').textContent = 'Ask';
    const meta = T.box.querySelector('.meta');
    if (s && s.error) { meta.innerHTML = `<span style="color:var(--gold)">${esc(s.error === 'stopped' ? 'Stopped.' : s.error)}</span>`; if (!T.text) T.box.querySelector('.a').innerHTML = ''; return; }
    A.turns.push({ role: 'assistant', content: T.text });
    const tps = s && s.evalMs ? (s.evalCount / (s.evalMs / 1000)).toFixed(1) : '?';
    meta.textContent = `${A.model} · ${(s.ms / 1000).toFixed(1)} s · ${tps} words-pieces/s · ${s.promptCount || 0} prompt tokens`;
    const v = videosFor(T.q + ' ' + (A.topic || ''));
    if (v.length) T.box.querySelector('.vids').innerHTML = '🎬 Checked videos: ' + v.map(x => `<a href="${esc(x[2])}" target="_blank" rel="noopener">${esc(x[0])}</a> (${esc(x[1])})`).join(' · ');
  }
  D.onAi((kind, id, a, b) => {
    const T = A.busy; if (!T || T.id !== id) return;
    if (kind === 'chunk') {
      if (b) { T.think += b; const th = T.box.querySelector('.think'); th.style.display = ''; th.textContent = '🧠 ' + T.think; th.scrollTop = th.scrollHeight; }
      if (a) { T.raw = (T.raw || '') + a; T.text = clean(T.raw); T.box.querySelector('.a').innerHTML = md(T.text, T.sources.length) || '<span class="muted">thinking…</span>'; }
      const near = log.scrollHeight - log.scrollTop - log.clientHeight < 120; if (near) log.scrollTop = log.scrollHeight;
    } else finish(T, a);
  });
  // click a [n] to highlight its source
  log.addEventListener('click', (e) => {
    const s = e.target.closest('sup[data-s]'); if (!s) return; const box = s.closest('#aiLog > div'); if (!box) return;
    box.querySelectorAll('.srcs div').forEach(d => d.classList.toggle('hl', d.dataset.s === s.dataset.s));
  });
  U.aiAsk = (q, mode) => { open(); ask(q, mode || 'teach'); };
  U.ACT.aiTopic = (el) => { open(); A.topic = el.dataset.q; $('aiTopic').innerHTML = `About: <b>${esc(A.topic)}</b>`; ask('Explain ' + el.dataset.q + '.', 'teach'); };
})();
