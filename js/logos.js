/* ============================================================================
 * SILICON EMPIRE - company logos (UI, loaded near the end)
 *  REAL companies: their real logos (img/logo_<ID>.png, from Wikimedia Commons / Wikidata
 *  "logo image"). Trademarks of their owners, shown for education only. They are added
 *  automatically wherever a real company is named on a page (on a small white badge so
 *  dark logos stay readable on the neon theme).
 *  YOUR companies (the parent and every subsidiary): custom neon logos drawn in SVG from
 *  the name. "🎨 New logo" gives a different design; the choice is saved in the game.
 * ==========================================================================*/
(function () {
  const U = window.UI; if (!U) return;
  const esc = U.h.esc;
  /* ---------------------------------------------------------------- real logos */
  const FILES = { IBM: 'png', TXN: 'png', MOT: 'png', FCI: 'jpg', NSM: 'png', INTC: 'png', AMD: 'png', AMAT: 'png', SSNLF: 'png', AAPL: 'png', KLAC: 'png', TEL: 'png', MU: 'png', LRCX: 'png', DELL: 'png', CDNS: 'png', QCOM: 'png', SNPS: 'png', ASML: 'png', TSM: 'png', ARM: 'png', NVDA: 'png', MTK: 'png',
    ORCL: 'png', MSFT: 'png', ADBE: 'png', AMZN: 'png', CRM: 'png', GOOGL: 'png', META: 'png', NOW: 'png', MDB: 'png', DDOG: 'png', SNOW: 'png', PLTR: 'png', AI: 'png', CRWV: 'png', QBTS: 'png', IONQ: 'png', RGTI: 'png', MOS: 'png', ZILOG: 'png' };
  const ALIAS = { 'Intel': 'INTC', 'AMD': 'AMD', 'NVIDIA': 'NVDA', 'Nvidia': 'NVDA', 'TSMC': 'TSM', 'Samsung': 'SSNLF', 'Samsung Electronics': 'SSNLF', 'Samsung Foundry': 'SSNLF', 'Apple': 'AAPL', 'Qualcomm': 'QCOM', 'MediaTek': 'MTK', 'Arm': 'ARM', 'ARM': 'ARM',
    'Texas Instruments': 'TXN', 'Micron': 'MU', 'ASML': 'ASML', 'Applied Materials': 'AMAT', 'Lam Research': 'LRCX', 'Tokyo Electron': 'TEL', 'KLA': 'KLAC', 'Synopsys': 'SNPS', 'Cadence': 'CDNS', 'IBM': 'IBM', 'Motorola': 'MOT', 'Zilog': 'ZILOG', 'MOS Technology': 'MOS',
    'Fairchild': 'FCI', 'Fairchild Semiconductor': 'FCI', 'National Semiconductor': 'NSM', 'Dell': 'DELL', 'Microsoft': 'MSFT', 'Google': 'GOOGL', 'Alphabet': 'GOOGL', 'Amazon': 'AMZN', 'AWS': 'AMZN', 'Oracle': 'ORCL', 'Adobe': 'ADBE', 'Meta': 'META', 'Salesforce': 'CRM',
    'ServiceNow': 'NOW', 'MongoDB': 'MDB', 'Datadog': 'DDOG', 'Snowflake': 'SNOW', 'Palantir': 'PLTR', 'C3.ai': 'AI', 'CoreWeave': 'CRWV', 'D-Wave': 'QBTS', 'IonQ': 'IONQ', 'Rigetti': 'RGTI' };
  (SE.COMPANIES || []).forEach(c => { if (FILES[c.id]) ALIAS[c.name] = c.id; });
  const NAMES = Object.keys(ALIAS).sort((a, b) => b.length - a.length);
  U.realLogo = (id) => FILES[id] ? `<img class="clogo" src="img/logo_${id}.${FILES[id]}" alt="" loading="lazy">` : '';
  U.realLogoFor = (name) => { const n = (name || '').trim(); if (ALIAS[n]) return ALIAS[n]; const k = NAMES.find(a => n.startsWith(a + ' ') || n.startsWith(a + ' ·') || n.startsWith(a + ',')); return k ? ALIAS[k] : null; };

  /* ---------------------------------------------------------------- your logos (SVG) */
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  const initials = (n) => { const w = (n || '?').replace(/\b(Inc|Corp|Ltd|LLC|Co)\.?$/i, '').split(/[\s\-]+/).filter(x => /[A-Za-z0-9]/.test(x)); return ((w[0] || '?')[0] + (w[1] ? w[1][0] : (w[0] || '')[1] || '')).toUpperCase(); };
  const SHAPES = 6;
  function styleOf(key, name, st) { if (st && st.s != null) return st; const h = hash(key + '|' + name); return { s: h % SHAPES, h: (h >>> 3) % 360, d: 60 + (h >>> 11) % 120 }; }
  let gid = 0;
  U.ownLogo = function (key, name, st, px) {
    const S = styleOf(key, name, st), c1 = `hsl(${S.h},100%,58%)`, c2 = `hsl(${(S.h + S.d) % 360},100%,55%)`, id = 'lg' + (++gid), sz = px || 22, t = initials(name);
    const shape = [
      '<polygon points="32,3 57,17.5 57,46.5 32,61 7,46.5 7,17.5"/>',
      '<circle cx="32" cy="32" r="28"/>',
      '<rect x="8" y="8" width="48" height="48" rx="7"/>',
      '<path d="M32 4 L56 12 V32 C56 46 45 56 32 61 C19 56 8 46 8 32 V12 Z"/>',
      '<polygon points="32,3 61,32 32,61 3,32"/>',
      '<rect x="6" y="14" width="52" height="36" rx="18"/>'][S.s % SHAPES];
    const pins = S.s % SHAPES === 2 ? [16, 26, 38, 48].map(p => `<rect x="${p - 1.5}" y="1" width="3" height="6" rx="1"/><rect x="${p - 1.5}" y="57" width="3" height="6" rx="1"/><rect x="1" y="${p - 1.5}" width="6" height="3" rx="1"/><rect x="57" y="${p - 1.5}" width="6" height="3" rx="1"/>`).join('') : '';
    return `<svg class="ownlogo" width="${sz}" height="${sz}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
      <g fill="${c1}" opacity=".9">${pins}</g><g fill="#05080c" stroke="url(#${id})" stroke-width="4">${shape}</g><g fill="url(#${id})" opacity=".18">${shape}</g>
      <text x="32" y="${t.length > 1 ? 40 : 42}" text-anchor="middle" font-family="Orbitron,Arial Black,sans-serif" font-weight="900" font-size="${t.length > 1 ? 22 : 28}" fill="#fff" style="paint-order:stroke" stroke="url(#${id})" stroke-width="1">${esc(t)}</text></svg>`;
  };
  U.parentLogo = (px) => SE.S ? U.ownLogo('parent', SE.S.company, SE.S.logo, px) : '';
  U.subLogo = (sub, px) => U.ownLogo(sub.id, sub.name, sub.logo, px);
  SE.newLogo = function (who) {
    const S = SE.S, r = () => Math.floor(SE.rnd() * 1e9), o = who === 'parent' ? S : (S.subs || []).find(x => x.id === who); if (!o) return 'Not found.';
    const old = styleOf(who, who === 'parent' ? S.company : o.name, o.logo); let s; do { s = { s: r() % SHAPES, h: r() % 360, d: 60 + r() % 120 }; } while (s.s === old.s && Math.abs(s.h - old.h) < 40);
    o.logo = s; return '';
  };

  /* ---------------------------------------------------------------- put logos on every page */
  const SEL = 'b, .who, h5, .role, td:first-child, h2, h3, .co-card span';
  function decorate(root) {
    const S = SE.S; if (!S) return;
    const mine = [[S.company, () => U.parentLogo(18)]].concat((S.subs || []).map(s => [s.name, () => U.subLogo(s, 18)]));
    root.querySelectorAll(SEL).forEach(el => {
      if (el.closest('[data-lg], button, .clogo-skip, .formula') || el.classList.contains('mono') || el.querySelector('img.clogo, svg.ownlogo')) return;
      const txt = (el.textContent || '').trim(); if (!txt || txt.length > 60) return;
      // a table name cell with a tag after it ("Intel Pentium <REAL>"): match on the leading text
      if (el.children.length && el.tagName === 'TD' && el.firstChild && el.firstChild.nodeType === 3) {
        const id0 = U.realLogoFor(el.firstChild.textContent.trim()); if (id0) { el.dataset.lg = 1; el.insertAdjacentHTML('afterbegin', U.realLogo(id0)); return; }
      }
      // our own companies first (exact name, or "🧠 Name" with an icon)
      const own = mine.find(m => m[0] && (txt === m[0] || (txt.endsWith(' ' + m[0]) && txt.length - m[0].length <= 4) || txt.startsWith(m[0] + ' (') || txt.startsWith(m[0] + ' ·')));
      if (own && el.children.length <= 1) { el.dataset.lg = 1; el.insertAdjacentHTML('afterbegin', own[1]() + ' '); return; }
      if (el.children.length) return;
      const id = U.realLogoFor(txt); if (!id) return;
      el.dataset.lg = 1; el.insertAdjacentHTML('afterbegin', U.realLogo(id));
    });
  }
  U.decorateLogos = decorate;
  let queued = false;
  const run = () => { queued = false; document.querySelectorAll('.view.page.on, .view.page, #modalBody').forEach(v => { if (v.offsetParent !== null || v.id === 'modalBody') decorate(v); }); hudLogo(); };
  const obs = new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(run); } });
  const main = document.querySelector('main') || document.body; obs.observe(main, { childList: true, subtree: true });
  const mb = document.getElementById('modalBody'); if (mb && !main.contains(mb)) obs.observe(mb, { childList: true, subtree: true });
  // the logo in the top bar
  let lastKey = '';
  function hudLogo() {
    const co = document.getElementById('hCo'); if (!co || !SE.S) return;
    let sp = document.getElementById('hLogo'); if (!sp) { sp = document.createElement('span'); sp.id = 'hLogo'; co.parentNode.insertBefore(sp, co); }
    const k = SE.S.company + JSON.stringify(SE.S.logo || 0); if (k !== lastKey) { lastKey = k; sp.innerHTML = U.parentLogo(30); }
  }
  setInterval(hudLogo, 1500);

  /* ---------------------------------------------------------------- 🎨 buttons on the Group page */
  const base = U.PAGES.group;
  U.PAGES.group = function () {
    let h = base();
    (SE.subs ? SE.subs() : []).forEach(sub => { const key = `data-act="subOpen" data-id="${sub.id}"`, i = h.indexOf(key); if (i < 0) return; const j = h.indexOf('</button>', i) + 9; h = h.slice(0, j) + `<button class="btn sm" data-act="newLogo" data-id="${sub.id}" title="Design a new logo">🎨</button>` + h.slice(j); });
    return h.replace('<h2>Group: <em>subsidiaries</em></h2>', `<h2>${U.parentLogo(34)} Group: <em>subsidiaries</em> <button class="btn sm" data-act="newLogo" data-id="parent" title="Design a new logo for ${esc(SE.S.company)}">🎨 New logo</button></h2>`);
  };
  Object.assign(U.ACT, { newLogo: (el) => { SE.newLogo(el.dataset.id); lastKey = ''; U.refresh(true); } });

  const css = document.createElement('style'); css.textContent = `
    img.clogo { height: 1.3em; max-width: 5.2em; object-fit: contain; background: #fff; border-radius: 4px; padding: 2px 4px; vertical-align: middle; margin-right: 6px; box-shadow: 0 0 6px rgba(0,229,255,.35); }
    svg.ownlogo { vertical-align: middle; filter: drop-shadow(0 0 4px rgba(0,229,255,.5)); flex: 0 0 auto; }
    #hLogo { display: inline-flex; align-items: center; margin-right: 8px; } #hLogo svg { filter: drop-shadow(0 0 6px rgba(255,0,200,.6)); }
    h2 svg.ownlogo { margin-right: 4px; }`;
  document.head.appendChild(css);
  if (U.CREDITS) U.CREDITS.push('Company logos (Intel, AMD, NVIDIA, TSMC, Apple, IBM and others) - Wikimedia Commons via Wikidata "logo image"; trademarks of their owners, used for education only, no endorsement implied.');
})();
