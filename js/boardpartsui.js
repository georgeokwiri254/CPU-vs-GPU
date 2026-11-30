/* ============================================================================
 * SILICON EMPIRE - add-on parts on product boards: drawing, side card, product-card row
 *  (loaded after prodboard.js). Installed parts are drawn as daughter modules on an
 *  expansion rail to the right of the board; open slots are dashed empty sockets.
 * ==========================================================================*/
(function () {
  const U = window.UI, H = U.h, { esc, fm } = H;
  const T = (x, y, s, size, fill, extra) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-family="Inter" ${extra || ''}>${esc(s)}</text>`;
  const slots = (p) => SE.addonsFor(p).filter(a => SE.addonsOf(p)[a.id] || SE.addonOpen(a));
  U.addonView = (p) => slots(p).length ? '0 0 1860 880' : '0 0 1600 880';
  U.addonSvg = function (p) {
    const list = slots(p); if (!list.length) return '';
    const add = SE.addonsOf(p), sel = window.BOARD && BOARD.sel, x = 1640, h = Math.min(120, Math.floor(760 / list.length) - 12);
    let g = `<rect x="${x - 22}" y="40" width="226" height="${list.length * (h + 12) + 50}" rx="12" fill="#0a1410" stroke="#1f3a2c"/>` + T(x - 6, 66, 'EXPANSION RAIL', 13, '#8a98a8', 'letter-spacing="2"');
    list.forEach((a, i) => {
      const y = 82 + i * (h + 12), on = !!add[a.id], id = 'qa_' + a.id + ':' + p.id, picked = sel === id;
      g += `<path d="M1600 ${y + h / 2} H${x - 22}" stroke="${on ? '#c08040' : '#2a3646'}" stroke-width="3" ${on ? '' : 'stroke-dasharray="6 6"'}/>`;
      g += `<g class="hot${on ? '' : ' empty'}${picked ? ' sel' : ''}" data-id="${id}" data-tip="${esc((on ? 'Installed: ' : 'Empty slot - you can install: ') + a.name + '. ' + a.desc)}">`;
      if (on) {
        g += `<rect x="${x}" y="${y}" width="180" height="${h}" rx="8" fill="url(#qDimm)" stroke="#2f7a48"/>` + `<rect x="${x + 10}" y="${y + h - 12}" width="160" height="8" fill="url(#qGold)"/>`
          + `<rect x="${x + 14}" y="${y + 10}" width="${Math.min(52, h - 30)}" height="${Math.min(52, h - 30)}" rx="4" fill="url(#qEpoxy)" stroke="#555"/>` + T(x + 40, y + 10 + Math.min(52, h - 30) / 2 + 6, a.icon, 18, '#fff', 'text-anchor="middle"')
          + T(x + 76, y + 26, a.name.split(' (')[0].slice(0, 18), 13, '#ecffc4') + T(x + 76, y + 44, 'since ' + SE.fmtDate(add[a.id]).split(' ').pop(), 11, '#8a98a8');
      } else {
        g += `<rect x="${x}" y="${y}" width="180" height="${h}" rx="8" fill="#060a0d" stroke="#B6FF00" stroke-opacity=".5" stroke-dasharray="7 5"/>` + T(x + 90, y + h / 2 - 4, '+ ' + a.icon + ' empty slot', 14, '#B6FF00', 'text-anchor="middle"') + T(x + 90, y + h / 2 + 16, a.name.split(' (')[0].slice(0, 24), 11, '#8a98a8', 'text-anchor="middle"');
      }
      g += `<rect class="hl" x="${x - 6}" y="${y - 6}" width="192" height="${h + 12}" rx="10"/></g>`;
    });
    return g;
  };

  // right panel for an add-on part
  const baseCard = U.extraCard;
  U.extraCard = function (id) {
    if (!id || !id.startsWith('qa_')) return baseCard ? baseCard(id) : '';
    const [aid, pid] = id.slice(3).split(':'), p = SE.prods().find(x => x.id === pid), a = SE.addon(aid); if (!p || !a) return '';
    const on = !!SE.addonsOf(p)[aid], fee = SE.addonFee(p, a), gain = SE.addonGain(p, aid, !on);
    return `<div class="sec"><h4>${a.icon} ${esc(a.name)} ${a.est ? '<span class="tag est">FUTURE · EST</span>' : '<span class="tag real">REAL</span>'}</h4><p>${esc(a.desc)}</p><p class="muted"><b>Real:</b> ${esc(a.real)}</p></div>
      <div class="sec"><h4>Effect on ${esc(p.name)}</h4><table class="kv"><tr><td>Status</td><td class="${on ? 'a' : 'g'}">${on ? 'INSTALLED' : 'Empty slot'}</td></tr><tr><td>Attractiveness</td><td>+${Math.round(a.appeal * 100)}%${a.id === 'pqc' ? ' (×2 after Q-Day)' : ''}</td></tr><tr><td>Unit cost</td><td>+${(a.unit * 100).toFixed(1)}% (${(() => { const v = SE.prodUnitCost(p) * a.unit; return v < 10 ? "$" + v.toFixed(2) : fm(v); })()} per chip)</td></tr><tr><td>Design fee</td><td>${on ? 'paid' : fm(fee)}</td></tr>
      <tr><td>${on ? 'Removing it' : 'Gross change'}</td><td class="${gain >= 0 ? 'a' : 'r'}">${gain >= 0 ? '+' : ''}${fm(gain)} / month</td></tr></table>
      <p class="muted">👷 CTO view: ${on ? (gain > 1000 ? 'remove it - customers no longer pay for it.' : 'keep it.') : gain > 0 ? 'install it - payback about ' + Math.max(1, Math.ceil(fee / gain)) + ' months.' : 'not worth it yet at this price and market.'}</p>
      <div class="row-btns">${on ? `<button class="btn sm" data-act="addonOff" data-id="${p.id}" data-a="${aid}">Remove</button>` : `<button class="btn acid" data-act="addonOn" data-id="${p.id}" data-a="${aid}" ${SE.S.cash >= fee ? '' : 'disabled'}>🔧 Install (${fm(fee)})</button>`}</div></div>`;
  };

  // product card row
  U.addonRow = function (p) {
    const list = SE.addonsFor(p); if (!list.length) return '';
    const add = SE.addonsOf(p);
    return `<div class="row-btns" style="margin:6px 0;align-items:center"><span class="muted" style="font-size:12px">🔌 Board parts:</span>${list.map(a => add[a.id] ? `<button class="btn sm acid" data-act="opsSel" data-id="qa_${a.id}:${p.id}" title="${esc(a.desc)}">${a.icon} ${esc(a.name.split(' (')[0])} ✓</button>`
      : SE.addonOpen(a) ? `<button class="btn sm" data-act="addonOn" data-id="${p.id}" data-a="${a.id}" title="${esc(a.desc)}">+ ${a.icon} ${esc(a.name.split(' (')[0])} (${fm(SE.addonFee(p, a))})</button>` : '').join('') || '<span class="muted" style="font-size:12px">none available yet</span>'}</div>`;
  };

  Object.assign(U.ACT, {
    addonOn: (el) => { const w = SE.addonInstall(el.dataset.id, el.dataset.a); if (w) H.toast(w, 'bad'); else H.toast('Part installed on the board.', 'good'); U.refresh(true); },
    addonOff: (el) => { const w = SE.addonRemove(el.dataset.id, el.dataset.a); if (w) H.toast(w, 'bad'); U.refresh(true); }
  });
  if (U.HELP && U.HELP.products) U.HELP.products.push('🔌 Board parts: install NEW parts on a product board (security chip, AI engine, Wi-Fi, DPU, post-quantum engine...). They appear as modules on the board\'s expansion rail. The CTO installs the ones that pay back and removes the ones that stop paying.');
})();
