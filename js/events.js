/* ============================================================================
 * SILICON EMPIRE - 📰 Events tab: the full event log with filters (loaded after subsui.js)
 * Category chips (with counts), good / bad, year, text search, grouped by month.
 * The "News log" buttons (bottom bar, Menu) open this tab.
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc } = H;
  U.ev = U.ev || { cat: 'all', tone: 'all', year: 'all', q: '', n: 150 };

  const CATS = [
    ['all', '🗂️', 'All'], ['research', '🔬', 'Research'], ['people', '👷', 'People'], ['exec', '👔', 'Executives'], ['subs', '🏢', 'Subsidiaries'],
    ['money', '💰', 'Company & money'], ['rival', '⚔️', 'Rivals'], ['market', '📈', 'Stock market'], ['world', '🌍', 'World history'], ['goal', '🎯', 'Goals'], ['other', '•', 'Other']
  ];
  // which category an event belongs to (from its kind and its text)
  function catOf(n) {
    const t = n.t, subNames = (SE.S.subs || []).map(x => x.name);
    if (n.k === 'goal' || /^GOAL COMPLETE/.test(t)) return 'goal';
    if (n.k === 'rival' || /^RIVAL LAUNCH/.test(t)) return 'rival';
    if (n.k === 'world') return 'world';
    if (n.k === 'market' || /NEW LISTING|earnings (beat|miss)|left the market|shares were paid/.test(t)) return 'market';
    if (/ acted: /.test(t)) return 'exec';
    if (/SUBSIDIARY|subsidiar|capacity level|ran out of money and was closed|is out of cash\. Inject|paid .* up to |^Sold /.test(t) || subNames.some(s => t.indexOf(s) >= 0)) return 'subs';
    if (n.k === 'research' || /BREAKTHROUGH|Research (started|failed|cancelled)|TAPE-OUT|FOUNDER PUSH|Tip: the new chip/.test(t)) return 'research';
    if (/joins as|resigned|left the (CEO|CMO|CTO) role|Hired |quit \(|was let go|bonus|SANDBOX|new CEO of/.test(t)) return /joins as|resigned|left the (CEO|CMO|CTO)/.test(t) ? 'exec' : 'people';
    if (/invested|Founded|BANKRUPT|WARNING|SOLD OUT|shipments|Laboratory upgraded|out of money/i.test(t)) return 'money';
    return 'other';
  }
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const TONE = { good: ['good', 'goal'], bad: ['bad', 'warn'] };
  function filtered() {
    const S = SE.S, f = U.ev, q = f.q.trim().toLowerCase();
    return S.news.map(n => Object.assign({ c: catOf(n), y: SE.dateOf(n.d).getUTCFullYear() }, n)).filter(n =>
      (f.cat === 'all' || n.c === f.cat) && (f.tone === 'all' || TONE[f.tone].includes(n.k)) && (f.year === 'all' || n.y === +f.year) && (!q || n.t.toLowerCase().includes(q)));
  }

  function pEvents() {
    const S = SE.S, f = U.ev, all = S.news.map(n => ({ c: catOf(n), y: SE.dateOf(n.d).getUTCFullYear() })), list = filtered();
    const counts = {}; all.forEach(n => counts[n.c] = (counts[n.c] || 0) + 1); counts.all = all.length;
    const years = [...new Set(all.map(n => n.y))].sort((a, b) => b - a);
    const icon = {}; CATS.forEach(c => icon[c[0]] = c[1]);
    let html = '', lastM = '';
    list.slice(0, f.n).forEach(n => {
      const d = SE.dateOf(n.d), m = MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); if (m !== lastM) { html += `<div class="ev-m">${m}</div>`; lastM = m; }
      html += `<div class="ev n ${n.k}"><small>${SE.fmtDate(n.d)}</small><span class="ev-c" data-tip="${esc(CATS.find(c => c[0] === n.c)[2])}">${icon[n.c]}</span><span class="ev-t">${esc(n.t)}</span></div>`;
    });
    return `<h2>Events: <em>company log</em></h2><p class="lead">Everything that has happened since ${esc(S.company)} was founded, newest first. Filter by type, by good or bad news, by year, or search the text. The log keeps the latest ${SE.NEWS_MAX || 1000} events.</p>
      <div class="ev-chips">${CATS.filter(c => c[0] === 'all' || counts[c[0]]).map(c => `<button class="chip-btn ${f.cat === c[0] ? 'on' : ''}" data-act="evCat" data-c="${c[0]}">${c[1]} ${c[2]} <b>${counts[c[0]] || 0}</b></button>`).join('')}</div>
      <div class="toolbar">
        <input id="evQ" type="search" placeholder="🔎 Search events (e.g. Intel, tape-out, bonus)" value="${esc(f.q)}" style="flex:1;min-width:200px">
        <div class="seg">${[['all', 'All'], ['good', '✅ Good'], ['bad', '⚠️ Bad']].map(t => `<button data-act="evTone" data-t="${t[0]}" class="${f.tone === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</div>
        <select id="evYear"><option value="all">All years</option>${years.map(y => `<option value="${y}" ${String(f.year) === String(y) ? 'selected' : ''}>${y}</option>`).join('')}</select>
        ${f.cat !== 'all' || f.tone !== 'all' || f.year !== 'all' || f.q ? '<button class="btn sm" data-act="evReset">✕ Clear filters</button>' : ''}
        <span class="stat">Showing <b>${Math.min(f.n, list.length)}</b> of <b>${list.length}</b></span></div>
      <div class="panel newslog evlog">${html || '<div class="muted">No events match these filters.</div>'}</div>
      ${list.length > f.n ? `<div style="text-align:center;margin-top:10px"><button class="btn" data-act="evMore">Show ${Math.min(150, list.length - f.n)} more</button></div>` : ''}`;
  }
  U.PAGES.events = pEvents;

  const re = () => U.page();
  Object.assign(U.ACT, {
    evCat: (el) => { U.ev.cat = el.dataset.c; U.ev.n = 150; re(); },
    evTone: (el) => { U.ev.tone = el.dataset.t; U.ev.n = 150; re(); },
    evReset: () => { U.ev = { cat: 'all', tone: 'all', year: 'all', q: '', n: 150 }; re(); },
    evMore: () => { U.ev.n += 150; re(); },
    newsLog: () => { H.closeModal(); H.setTab('events'); }      // bottom-bar and Menu buttons open the tab
  });
  let tq = null;
  document.addEventListener('input', (e) => {
    if (e.target.id === 'evQ') { U.ev.q = e.target.value; U.ev.n = 150; clearTimeout(tq); tq = setTimeout(() => { const pos = e.target.selectionStart; re(); const q = document.getElementById('evQ'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (x) { } } }, 250); }
  });
  document.addEventListener('change', (e) => { if (e.target.id === 'evYear') { U.ev.year = e.target.value; U.ev.n = 150; re(); } });
})();
