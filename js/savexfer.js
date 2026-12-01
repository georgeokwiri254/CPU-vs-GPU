/* ============================================================================
 * SILICON EMPIRE - move a save between the PC app and the phone app
 *  The two keep saves in different places: the PC app writes files
 *  (%APPDATA%\Silicon Empire\saves), the phone app uses its browser storage. The save
 *  itself is the same JSON on both, so:
 *    📤 Export: the current game becomes ONE file (SiliconEmpire_<company>_<date>.json).
 *       On a phone it opens the share sheet (Google Drive, WhatsApp, e-mail, Nearby
 *       Share…); on the PC it is saved to a folder you choose.
 *    📥 Import: pick that file on the other device. It is stored as "Imported save"
 *       (slot 90, so none of your slots is overwritten) and loaded. From then on the
 *       normal autosave keeps it, and it is the SAME game (same game id), so moving it
 *       back and forth keeps one company, not copies.
 *  No internet or account needed; nothing leaves the device unless you share the file.
 * ==========================================================================*/
(function () {
  const U = window.UI; if (!U) return;
  const H = U.h, esc = H.esc, STORE = U.STORE, SLOT = 90;
  const fileName = () => { const S = SE.S; return ('SiliconEmpire_' + S.company + '_' + SE.fmtDate().replace(/ /g, '-')).replace(/[^A-Za-z0-9_\-]/g, '') + '.json'; };
  function exportText() { return JSON.stringify({ app: 'silicon-empire', v: 1, exported: new Date().toISOString(), from: window.desktop ? 'pc' : 'phone', meta: JSON.parse(SE.saveMeta()), save: SE.serialize() }); }
  async function doExport() {
    if (!SE.S) return H.toast('Start or load a game first.', 'bad');
    if (SE.autosave) SE.autosave('export');
    const txt = exportText(), name = fileName();
    try {
      const f = new File([txt], name, { type: 'application/json' });
      if (!window.desktop && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Silicon Empire save', text: SE.S.company + ' · ' + SE.fmtDate() }); H.toast('Save shared. Open it on the other device with 📥 Import.', 'good'); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(txt); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    H.toast('Save exported as ' + name + ' (' + Math.round(txt.length / 1024) + ' KB). Copy it to the other device and use 📥 Import.', 'good');
  }
  function parse(txt) {
    let j; try { j = JSON.parse(txt); } catch (e) { return { err: 'This is not a Silicon Empire save file.' }; }
    if (j && j.app === 'silicon-empire' && typeof j.save === 'string') return { save: j.save, meta: j.meta, from: j.from, when: j.exported };
    if (j && j.cpu && j.research) return { save: txt, meta: null };          // a raw slot file from the PC saves folder
    if (j && j.S && j.S.research) return { save: txt, meta: null };
    return { err: 'This file is not a Silicon Empire save.' };
  }
  function doImport(file) {
    const rd = new FileReader();
    rd.onload = () => {
      const p = parse(String(rd.result)); if (p.err) return H.toast(p.err, 'bad');
      const keep = SE.S, keepJ = keep ? SE.serialize() : null;
      try { SE.restore(p.save); } catch (e) { if (keepJ) SE.restore(keepJ); return H.toast('Could not read this save: ' + e.message, 'bad'); }
      const meta = SE.saveMeta();
      if (keepJ) SE.restore(keepJ); else SE.S = keep;
      if (STORE.save(SLOT, p.save, meta) === false) return H.toast('Could not store the imported save (storage full?).', 'bad');
      H.closeModal(); H.toast('Imported ' + esc(JSON.parse(meta).company) + ' · ' + esc(JSON.parse(meta).date) + (p.from ? ' from the ' + (p.from === 'pc' ? 'PC' : 'phone') : '') + '.', 'good');
      U.ACT.loadSlot({ dataset: { slot: SLOT } });
    };
    rd.onerror = () => H.toast('Could not read the file.', 'bad');
    rd.readAsText(file);
  }
  function pickFile() { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = () => { if (i.files && i.files[0]) doImport(i.files[0]); }; i.click(); }
  const box = () => {
    const m = STORE.meta(SLOT);
    return `<div class="xfer"><h4 class="muted" style="margin:14px 0 6px">📲 MOVE YOUR GAME BETWEEN PC AND PHONE</h4>
      <div class="row-btns">${SE.S && U.running ? '<button class="btn acid" data-act="xferOut">📤 Export this game</button>' : ''}<button class="btn cyan" data-act="xferIn">📥 Import a save file</button>${m ? `<button class="btn sm" data-act="loadSlot" data-slot="${SLOT}">Load imported: ${esc(m.company)} · ${esc(m.date)}</button>` : ''}</div>
      <p class="muted" style="font-size:11.5px;margin:6px 0 0">${window.desktop ? 'PC: Export saves one file to a folder you choose. Send it to your phone (Google Drive, WhatsApp, e-mail, USB…), then on the phone open Menu → 📥 Import.' : 'Phone: Export opens the share sheet (Drive, WhatsApp, e-mail…). On the PC open Menu → 📥 Import and pick the file.'} The PC and phone keep saves in different places, but the file is the same on both. Import never overwrites your slots: it goes to “Imported save” and continues as the same company.</p></div>`;
  };
  // add the box to the Menu and to the title screen's "Load game" window, whenever they are drawn
  const addBox = () => {
    const b = document.getElementById('modalBody'); if (!b || b.querySelector('.xfer')) return;
    const h2 = b.querySelector('h2'); if (!h2 || !/^(Menu|Load game)$/.test(h2.textContent.trim())) return;
    const h4 = [...b.querySelectorAll('h4')].find(x => /INJECT MONEY/.test(x.textContent)), d = document.createElement('div'); d.innerHTML = box();
    if (h4) b.insertBefore(d.firstChild, h4); else b.appendChild(d.firstChild);
  };
  const mb = document.getElementById('modalBody'); if (mb && window.MutationObserver) new MutationObserver(addBox).observe(mb, { childList: true });
  Object.assign(U.ACT, { xferOut: () => doExport(), xferIn: () => pickFile() });
  U.xfer = { exportText, parse, doImport };
  // the save slot list shows the imported slot too
  U.SLOT_NAMES = Object.assign(U.SLOT_NAMES || {}, { 90: 'Imported save' });
})();
