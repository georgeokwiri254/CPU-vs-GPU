/* ============================================================================
 * SILICON EMPIRE - upgrade history on the motherboard (loaded after events.js)
 *  - Right panel: when you click a part, "Upgrade history" lists every upgrade and research
 *    on that part, and who did it: you (founder), or your CEO / CMO / CTO acting on their own.
 *  - Board: a small badge on each part shows how many upgrades it has had
 *    (green = last one by you, gold = last one by a leader).
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc } = H;
  const ROLE = { founder: 'Founder', ceo: 'CEO', cmo: 'CMO', cto: 'CTO' }, ICON = { founder: '⭐', ceo: '🧭', cmo: '📣', cto: '🛠️' };
  const KIND = { up: ['🔧', 'Upgrade'], rstart: ['🔬', 'Research started'], rdone: ['✅', 'Research succeeded'], rfail: ['❌', 'Research failed'], push: ['⚡', 'Founder push'], down: ['🛑', 'Retired'] };
  const isUpgrade = (e) => e.k === 'up' || e.k === 'rdone';
  const log = (part) => ((SE.S && SE.S.upLog) || []).filter(e => !part || e.part === part);
  const whoTxt = (e) => e.role === 'founder' ? `<b class="a">${ICON.founder} You</b>${e.via ? ` <small class="muted">on ${ROLE[e.via]}'s advice</small>` : ''}` : `<b class="g">${ICON[e.role] || '👔'} ${ROLE[e.role]} ${esc(e.who)}</b> <small class="muted">acted on own</small>`;

  // section for the inspector of one part
  U.upHistory = function (part) {
    const all = log(part), ups = all.filter(isUpgrade), mine = ups.filter(e => e.role === 'founder').length, lead = ups.length - mine;
    const rows = all.slice(0, 25).map(e => `<div class="uh ${e.k}"><span class="uh-i" data-tip="${(KIND[e.k] || KIND.up || ['🔧', ''])[1]}">${(KIND[e.k] || KIND.up || ['🔧', ''])[0]}</span><div><div>${esc(e.t)}</div><small class="mono muted">${SE.fmtDate(e.d)}</small> · ${whoTxt(e)}</div></div>`).join('');
    const old = SE.S.upLogFrom > 0 ? `<div class="muted" style="font-size:11px;margin-top:4px">History is recorded from ${SE.fmtDate(SE.S.upLogFrom)} (this save is older than the feature).</div>` : '';
    return `<div class="sec"><h4>Upgrade history · who did it <span class="tag est">${ups.length}</span></h4>
      ${ups.length ? `<div class="uh-sum"><span>⭐ You: <b class="a">${mine}</b></span><span>👔 Leaders: <b class="g">${lead}</b></span>${ups[0] ? `<span>Last: ${SE.fmtDate(ups[0].d)}</span>` : ''}</div>` : ''}
      ${rows || '<div class="muted">No upgrades or research on this part yet. Use the upgrade box above, or let your leaders act (👔 Leaders → Power).</div>'}${old}</div>`;
  };
  // recent upgrades on the whole board, for the lab overview
  U.upRecent = function () {
    const all = log().filter(e => e.k !== 'rstart').slice(0, 6); if (!all.length) return '';
    return `<div class="sec"><h4>🔧 Recent upgrades on the board</h4>${all.map(e => `<div class="uh ${e.k}"><span class="uh-i">${(KIND[e.k] || KIND.up || ['🔧', ''])[0]}</span><div><div>${esc(e.t)}</div><small class="mono muted">${SE.fmtDate(e.d)}</small> · ${whoTxt(e)} <small class="muted">· ${esc((SE.COMPONENTS[e.part] || {}).short || e.part)}</small></div></div>`).join('')}<div class="muted" style="font-size:11px">Click a part to see its full history.</div></div>`;
  };

  // board badges: number of upgrades per part, at the top-right of the part
  const NS = 'http://www.w3.org/2000/svg';
  function badges() {
    const svg = BOARD.svg; if (!svg || BOARD.mode !== 'render' || !SE.S) return;
    const cam = svg.querySelector('#cam'); if (!cam) return;
    const seen = {};
    svg.querySelectorAll('.hot[data-id]').forEach(h => {
      const id = h.dataset.id; if (seen[id] || h.classList.contains('locked') || h.classList.contains('empty')) return;
      const ups = log(id).filter(isUpgrade); if (!ups.length) return; seen[id] = 1;
      let bb; try { bb = h.getBBox(); } catch (e) { return; } if (!bb.width) return;
      const lead = ups[0].role !== 'founder', g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'upbadge'); g.setAttribute('transform', `translate(${bb.x + bb.width - 4} ${bb.y + 8})`);
      g.setAttribute('data-tip', `${ups.length} upgrade${ups.length > 1 ? 's' : ''} on this part · last by ${lead ? ROLE[ups[0].role] + ' ' + ups[0].who : 'you'} (${SE.fmtDate(ups[0].d)}). Click the part for the history.`);
      g.innerHTML = `<circle r="13" fill="${lead ? '#FFC940' : '#B6FF00'}" stroke="#050505" stroke-width="2"/><text y="4.5" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="13" fill="#050505">${ups.length > 99 ? '99' : ups.length}</text>`;
      cam.appendChild(g);
    });
  }
  const draw = BOARD.draw;
  BOARD.draw = function (force) { draw.call(BOARD, force); badges(); };
  // the board only redraws when something changes; include the log length in that check
  const sig = BOARD.sig; if (sig) BOARD.sig = function () { return sig.call(BOARD) + '|u' + (((SE.S || {}).upLog) || []).length; };
  // older saves: start the history now
  const restore = SE.restore; SE.restore = function (j) { const s = restore(j); if (!s.upLog) { s.upLog = []; s.upLogFrom = s.day; } return s; };
})();
