/* ============================================================================
 * SILICON EMPIRE - who leads each subsidiary industry, and WHY you are ahead or behind
 *  Engine part (DOM-free): SE.SEG_LEADERS lists the REAL companies of each industry with the
 *  years they were active and their rough relative size over time (EST, rounded from public
 *  market-share reports). In the game the rest of the industry has a combined pull ("appeal")
 *  of 1 - the same number SE.subTarget compares you against - split between those companies.
 *  Customers you cannot serve (sold out) buy from them instead.
 *  SE.segRanking(sub) -> rows sorted by revenue (you included) + SE.subWhy(sub) -> the factors.
 *  UI part: U.subLeadersBox(sub) on each Group card.
 * ==========================================================================*/
(function (SE) {
  // [name, from, to (0 = still active), [[year, weight], ...]]  weights are relative sizes at that year
  const L = SE.SEG_LEADERS = {
    foundry: [['Fairchild / National (second source)', 1971, 1986, [[1971, 5], [1985, 3]]], ['UMC', 1980, 0, [[1980, 1], [1995, 5], [2010, 6], [2025, 5]]], ['TSMC', 1987, 0, [[1987, 2], [1995, 10], [2010, 25], [2025, 60]]],
      ['Chartered Semiconductor', 1987, 2009, [[1987, 1], [2000, 4]]], ['SMIC', 2000, 0, [[2000, 1], [2025, 5]]], ['Samsung Foundry', 2005, 0, [[2005, 1], [2015, 5], [2025, 9]]], ['GlobalFoundries', 2009, 0, [[2009, 5], [2025, 5]]]],
    memory: [['Intel', 1971, 1985, [[1971, 8], [1980, 4], [1985, 1]]], ['Mostek', 1971, 1985, [[1971, 3], [1978, 6], [1985, 2]]], ['Texas Instruments', 1971, 1998, [[1971, 3], [1985, 4], [1998, 2]]],
      ['NEC', 1975, 1999, [[1975, 2], [1986, 9], [1999, 4]]], ['Hitachi', 1975, 1999, [[1975, 2], [1986, 8], [1999, 3]]], ['Toshiba / Kioxia', 1980, 0, [[1980, 2], [1990, 7], [2010, 8], [2025, 6]]],
      ['Samsung', 1984, 0, [[1984, 1], [1993, 8], [2005, 15], [2025, 20]]], ['Micron', 1981, 0, [[1981, 1], [2000, 5], [2025, 12]]], ['SK hynix', 1985, 0, [[1985, 1], [2000, 5], [2025, 16]]], ['Elpida', 2000, 2013, [[2000, 3], [2012, 3]]]],
    packaging: [['Amkor', 1971, 0, [[1971, 3], [2000, 8], [2025, 6]]], ['ASE', 1984, 0, [[1984, 1], [2000, 6], [2025, 12]]], ['SPIL', 1984, 2018, [[1984, 1], [2010, 4]]], ['STATS ChipPAC', 1994, 2015, [[1994, 1], [2010, 3]]], ['JCET', 1972, 0, [[1972, 0.5], [2014, 1], [2016, 4], [2025, 5]]]],
    tools: [['Digital Research', 1974, 1991, [[1974, 3], [1981, 5], [1991, 1]]], ['Microsoft', 1975, 0, [[1975, 1], [1985, 6], [2000, 10], [2025, 12]]], ['Borland', 1983, 2008, [[1983, 3], [1990, 5], [2008, 1]]], ['IBM', 1971, 0, [[1971, 5], [1990, 4], [2025, 3]]],
      ['JetBrains', 2000, 0, [[2000, 0.5], [2025, 3]]], ['GitHub', 2008, 0, [[2008, 0.5], [2025, 4]]], ['Atlassian', 2002, 0, [[2002, 0.5], [2025, 5]]]],
    systems: [['IBM', 1971, 0, [[1971, 20], [1985, 25], [2005, 8], [2025, 4]]], ['Hewlett-Packard', 1971, 0, [[1971, 4], [2000, 12], [2025, 10]]], ['Texas Instruments (calculators)', 1971, 0, [[1971, 3], [1980, 3], [2025, 0.3]]], ['Casio', 1971, 0, [[1971, 2], [2025, 0.3]]],
      ['Apple', 1977, 0, [[1977, 1], [1985, 4], [1997, 2], [2025, 12]]], ['Commodore', 1977, 1994, [[1977, 2], [1984, 4], [1994, 0.5]]], ['Compaq', 1983, 2002, [[1983, 1], [1995, 7], [2002, 3]]], ['Dell', 1985, 0, [[1985, 1], [2000, 8], [2025, 8]]], ['Lenovo', 2005, 0, [[2005, 4], [2025, 11]]], ['ASUS / Acer', 1990, 0, [[1990, 1], [2025, 5]]]],
    equipment: [['Perkin-Elmer', 1971, 1990, [[1971, 4], [1980, 6], [1990, 1]]], ['Applied Materials', 1971, 0, [[1971, 1], [1990, 6], [2025, 18]]], ['GCA', 1975, 1988, [[1975, 2], [1982, 5], [1988, 1]]], ['Canon', 1975, 0, [[1975, 1], [1990, 5], [2025, 2]]],
      ['Nikon', 1980, 0, [[1980, 1], [1990, 8], [2025, 2]]], ['Tokyo Electron', 1980, 0, [[1980, 1], [1995, 7], [2025, 14]]], ['KLA', 1976, 0, [[1976, 0.5], [2025, 8]]], ['Lam Research', 1981, 0, [[1981, 0.5], [2025, 13]]], ['ASML', 1985, 0, [[1985, 0.5], [2000, 5], [2025, 22]]]],
    eda: [['Daisy Systems', 1981, 1990, [[1981, 3], [1985, 5], [1990, 1]]], ['Mentor Graphics / Siemens EDA', 1981, 0, [[1981, 2], [1990, 6], [2025, 6]]], ['Valid Logic', 1981, 1991, [[1981, 2], [1988, 3]]], ['Synopsys', 1987, 0, [[1987, 1], [2000, 7], [2025, 14]]], ['Cadence', 1988, 0, [[1988, 4], [2000, 8], [2025, 12]]]],
    asic: [['LSI Logic', 1981, 2014, [[1981, 3], [1995, 6], [2014, 2]]], ['VLSI Technology', 1981, 1999, [[1981, 2], [1995, 3]]], ['Fujitsu', 1981, 0, [[1981, 3], [1995, 4], [2025, 1]]], ['NEC', 1981, 0, [[1981, 3], [1995, 5], [2025, 1]]], ['IBM Microelectronics', 1985, 2015, [[1985, 2], [2005, 5], [2015, 2]]],
      ['Broadcom', 1991, 0, [[1991, 0.5], [2010, 6], [2025, 18]]], ['Marvell', 1995, 0, [[1995, 0.5], [2025, 6]]], ['Alchip / GUC', 2003, 0, [[2003, 0.5], [2025, 3]]]],
    gpu: [['NEC (µPD7220)', 1982, 1995, [[1982, 4], [1990, 2]]], ['Texas Instruments (TMS340)', 1986, 1996, [[1986, 3], [1995, 1]]], ['ATI', 1985, 2006, [[1985, 1], [1995, 6], [2005, 9]]], ['S3', 1989, 2000, [[1989, 1], [1995, 7], [2000, 1]]], ['Cirrus Logic', 1988, 1998, [[1988, 2], [1993, 5], [1998, 1]]],
      ['3dfx', 1995, 2000, [[1995, 2], [1998, 6], [2000, 1]]], ['NVIDIA', 1995, 0, [[1995, 1], [2000, 7], [2010, 10], [2025, 40]]], ['Intel (integrated)', 1998, 0, [[1998, 2], [2010, 8], [2025, 3]]], ['AMD (Radeon)', 2006, 0, [[2006, 9], [2025, 6]]]],
    cloud: [['Amazon Web Services', 2006, 0, [[2006, 5], [2015, 10], [2025, 10]]], ['Microsoft Azure', 2010, 0, [[2010, 1], [2025, 8]]], ['Google Cloud', 2008, 0, [[2008, 1], [2025, 4]]], ['IBM Cloud', 2011, 0, [[2011, 2], [2025, 1]]], ['Alibaba Cloud', 2009, 0, [[2009, 0.5], [2025, 1.5]]], ['Oracle Cloud', 2016, 0, [[2016, 0.5], [2025, 1.2]]]],
    ai: [['Google / DeepMind', 2012, 0, [[2012, 5], [2025, 8]]], ['Meta AI', 2013, 0, [[2013, 2], [2025, 4]]], ['Microsoft', 2012, 0, [[2012, 2], [2025, 6]]], ['Baidu', 2012, 0, [[2012, 2], [2025, 1]]], ['OpenAI', 2015, 0, [[2015, 0.5], [2025, 10]]], ['Anthropic', 2021, 0, [[2021, 0.3], [2025, 4]]]],
    os: [['Digital Research (CP/M)', 1974, 1987, [[1974, 3], [1981, 6], [1987, 1]]], ['IBM (OS/360, OS/2)', 1974, 0, [[1974, 8], [1990, 5], [2025, 1]]], ['Microsoft', 1980, 0, [[1980, 1], [1990, 10], [2000, 20], [2025, 18]]], ['Apple', 1984, 0, [[1984, 2], [2025, 4]]],
      ['Sun (Solaris)', 1985, 2010, [[1985, 1], [2000, 3]]], ['Red Hat', 1995, 0, [[1995, 0.3], [2025, 2]]], ['Google (Android, ChromeOS)', 2008, 0, [[2008, 0.5], [2025, 3]]]],
    apps: [['VisiCorp', 1979, 1985, [[1979, 3], [1983, 2]]], ['MicroPro (WordStar)', 1979, 1987, [[1979, 3], [1984, 2]]], ['Ashton-Tate (dBase)', 1980, 1991, [[1980, 1], [1986, 3]]], ['Lotus', 1983, 1995, [[1983, 5], [1990, 6], [1995, 2]]], ['WordPerfect', 1982, 1996, [[1982, 1], [1990, 5], [1996, 1]]],
      ['SAP', 1979, 0, [[1979, 1], [2000, 5], [2025, 8]]], ['Microsoft', 1985, 0, [[1985, 1], [1995, 10], [2025, 25]]], ['Adobe', 1985, 0, [[1985, 0.5], [2025, 6]]], ['Oracle (apps)', 2005, 0, [[2005, 3], [2025, 6]]], ['Salesforce', 2004, 0, [[2004, 0.5], [2025, 8]]]],
    games: [['Atari', 1972, 1984, [[1972, 5], [1982, 10], [1984, 1]]], ['Magnavox / Coleco / Mattel', 1972, 1985, [[1972, 2], [1982, 4]]], ['Activision', 1980, 0, [[1980, 1], [2000, 3], [2025, 6]]], ['Nintendo', 1980, 0, [[1980, 1], [1990, 12], [2025, 8]]],
      ['Sega', 1983, 0, [[1983, 1], [1993, 7], [2002, 2], [2025, 1]]], ['Electronic Arts', 1983, 0, [[1983, 0.5], [2000, 4], [2025, 5]]], ['Sony PlayStation', 1995, 0, [[1995, 3], [2000, 10], [2025, 10]]], ['Microsoft Xbox', 2002, 0, [[2002, 3], [2025, 7]]], ['Tencent', 2008, 0, [[2008, 1], [2025, 14]]]],
    data: [['SAS', 1976, 0, [[1979, 2], [2025, 2]]], ['Oracle', 1979, 0, [[1979, 1], [1990, 8], [2025, 12]]], ['Informix', 1981, 2001, [[1981, 1], [1995, 3]]], ['IBM (DB2)', 1983, 0, [[1983, 4], [2000, 6], [2025, 3]]], ['Sybase', 1984, 2010, [[1984, 1], [1995, 3], [2010, 1]]],
      ['Teradata', 1984, 0, [[1984, 1], [2025, 1.5]]], ['Microsoft (SQL Server)', 1989, 0, [[1989, 1], [2025, 9]]], ['Snowflake', 2015, 0, [[2015, 0.3], [2025, 3]]], ['Databricks', 2016, 0, [[2016, 0.3], [2025, 3]]]],
    quantum: [['IBM Quantum', 2016, 0, [[2016, 4], [2025, 4]]], ['D-Wave', 2016, 0, [[2016, 3], [2025, 1.5]]], ['Google Quantum AI', 2016, 0, [[2016, 2], [2025, 3]]], ['Rigetti', 2016, 0, [[2016, 1], [2025, 1]]], ['IonQ', 2019, 0, [[2019, 1], [2025, 3]]], ['Quantinuum', 2021, 0, [[2021, 2], [2025, 3]]]]
  };
  const wAt = (pts, y) => { if (y <= pts[0][0]) return pts[0][1]; for (let i = 0; i < pts.length - 1; i++) { const [a, wa] = pts[i], [b, wb] = pts[i + 1]; if (y <= b) return wa + (wb - wa) * (y - a) / (b - a); } return pts[pts.length - 1][1]; };
  // the rest of the industry right now: [{name, w}] with w summing to 1 (their combined appeal)
  SE.segRivals = function (segId) {
    const y = SE.yearFrac(), list = (L[segId] || []).filter(c => y >= c[1] && (!c[2] || y < c[2] + 1)).map(c => ({ name: c[0], w: Math.max(0.05, wAt(c[3], y)) }));
    if (!list.length) list.push({ name: 'Other companies', w: 1 });
    const tot = list.reduce((a, c) => a + c.w, 0); list.forEach(c => c.w /= tot); return list;
  };
  // ranking by revenue this month: customers you could not serve go to the others
  SE.segRanking = function (sub) {
    const s = SE.seg(sub.seg), market = SE.segMarket(s), l = sub.hist[sub.hist.length - 1] || {};
    const mySold = l.sold != null ? l.sold : sub.share, rest = Math.max(0, 1 - mySold);
    const rows = SE.segRivals(sub.seg).map(c => ({ name: c.name, share: rest * c.w, rev: market * rest * c.w, appeal: c.w }));
    rows.push({ name: sub.name, me: true, share: mySold, rev: l.rev || 0, appeal: SE.subAppeal(sub), wanted: sub.share });
    return rows.sort((a, b) => b.share - a.share);
  };
  // the factors behind your appeal (1.0 = an average company), and what is holding you back
  SE.subWhy = function (sub) {
    const P = SE.SUB_PRICE[sub.price], f = [];
    f.push({ k: 'Quality / tech', v: Math.pow(sub.quality / 50, 3), txt: 'quality ' + Math.round(sub.quality) + ' (50 = industry average); counts cubed: the biggest lever' });
    f.push({ k: 'Brand', v: Math.pow(SE.subBrand(sub) / 50, 1.2), txt: 'brand ' + Math.round(SE.subBrand(sub)) + ': built slowly by quality, sales and your group brand' });
    f.push({ k: 'Price policy', v: P.share, txt: P.label + (sub.price === 'low' ? ': more buyers, 15% less per sale' : sub.price === 'premium' ? ': fewer buyers, 25% more per sale' : '') });
    f.push({ k: 'CEO', v: 0.7 + sub.ceo.skill / 100 * 0.6, txt: sub.ceo.name + ', skill ' + Math.round(sub.ceo.skill) });
    if (SE.subRdBonus) f.push({ k: 'Finished R&D projects', v: SE.subRdBonus(sub), txt: (sub.rd ? sub.rd.i : 0) + ' industry breakthroughs done' });
    if (SE.isSoft && SE.isSoft(sub)) { const st = SE.subStage(sub); f.push({ k: 'Stage + developers', v: st.f * (1 + Math.min(0.8, (sub.devs || 0) / 60)), txt: st.t + ' stage · ' + (sub.devs || 0) + ' software engineers' }); }
    const l = sub.hist[sub.hist.length - 1] || {}, sold = l.sold != null ? l.sold : sub.share;
    const capLimited = sub.share > sold * 1.05;
    return { f, base: 0.22, appeal: SE.subAppeal(sub), capLimited, sold, wanted: sub.share };
  };

  /* ---------------------------------------------------------------- Group card (UI only) */
  if (typeof document === 'undefined' || !window.UI) return;
  const U = window.UI, H = U.h;
  U.subLeadersOpen = U.subLeadersOpen || {};
  U.subLeadersBox = function (sub) {
    const rows = SE.segRanking(sub), rank = rows.findIndex(r => r.me) + 1, top = rows[0], me = rows.find(r => r.me), W = SE.subWhy(sub);
    const lead = rows.find(r => !r.me), ahead = rank === 1;
    const ratio = lead ? W.appeal / lead.appeal : 0;
    const weak = W.f.filter(x => x.v < 0.95).sort((a, b) => a.v - b.v), strong = W.f.filter(x => x.v > 1.05).sort((a, b) => b.v - a.v);
    const verdict = ahead
      ? `<b class="a">#1 in the industry</b> · customers like you <b>${ratio.toFixed(1)}×</b> more than ${H.esc(lead.name)}${strong.length ? ', thanks to ' + strong.slice(0, 2).map(x => x.k.toLowerCase()).join(' and ') : ''}.`
      : `<b class="r">#${rank}</b> · ${H.esc(top.name)} leads with ${H.pct(top.share, 1)}. ${W.capLimited ? `<b class="g">You are sold out:</b> customers want ${H.pct(W.wanted, 0)} of the market but your plants only supply ${H.pct(W.sold, 0)}. Build bigger plants. ` : ''}${weak.length ? 'Holding you back: ' + weak.map(x => H.esc(x.k.toLowerCase()) + ' (×' + x.v.toFixed(2) + ')').join(', ') + '.' : ''}`;
    const open = !!U.subLeadersOpen[sub.id];
    return `<details class="subleaders" ${open ? 'open' : ''} data-id="${sub.id}" style="margin:6px 0"><summary style="cursor:pointer">🏆 Industry ranking: <b>#${rank}</b> of ${rows.length} · ${H.esc(top.me ? 'you lead' : top.name + ' leads')}</summary>
      <div class="muted" style="font-size:11.5px;margin:4px 0">${verdict}</div>
      <table class="t mini"><tr><th>#</th><th>Company</th><th class="n">Revenue / mo</th><th class="n">Share</th></tr>
        ${rows.slice(0, 8).concat(rank > 8 ? [me] : []).map(r => `<tr class="${r.me ? 'me' : ''}"><td>${rows.indexOf(r) + 1}</td><td>${H.esc(r.name)}${r.me && W.capLimited ? ' <small class="muted">(wanted ' + H.pct(r.wanted, 0) + ')</small>' : ''}</td><td class="n">${H.fm(r.rev)}</td><td class="n">${H.pct(r.share, 1)}</td></tr>`).join('')}</table>
      <div style="font-size:11.5px;margin-top:6px"><b>Why customers choose you</b> <span class="muted">(1.00 = an average rival)</span>
        <table class="t mini">${W.f.map(x => `<tr><td style="white-space:nowrap">${H.esc(x.k)}</td><td class="n mono ${x.v >= 1.05 ? 'a' : x.v < 0.95 ? 'r' : ''}"><b>×${x.v.toFixed(2)}</b></td><td class="muted">${H.esc(x.txt)}</td></tr>`).join('')}</table></div>
      <div class="muted" style="font-size:10.5px;margin-top:4px">Real companies of the industry; market size REAL-based EST; their shares and revenue are SIM in your game world.</div></details>`;
  };
  // remember open/closed across the auto-redraw
  document.addEventListener('toggle', (e) => { const d = e.target; if (d && d.classList && d.classList.contains('subleaders')) U.subLeadersOpen[d.dataset.id] = d.open; }, true);
})(window.SE);
