/* ============================================================================
 * SILICON EMPIRE - safe autosave (desktop + phone, loaded last)
 *  - autosave to slot 0 every 30 seconds of play, every game month, and when the app is
 *    hidden / closed / updated
 *  - every game has an id: starting or loading ANOTHER company never overwrites the old
 *    autosave - it moves to "Earlier autosave 1-3" (slots 91-93)
 *  - title screen: "Continue" loads your most recent save in one tap
 *  - asks the browser to keep the storage (not evicted when the phone is low on space)
 *  - a failed save is reported instead of being silent
 *  - also: while you scroll or touch a page, it is not redrawn (so sideways scroll works)
 * ==========================================================================*/
(function () {
  const U = window.UI, STORE = U.STORE, esc = U.h.esc;
  const newId = () => 'G' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  const baseNew = SE.newGame;
  SE.newGame = function (o) { const s = baseNew(o); SE.S.gid = newId(); return s; };
  const gid = () => SE.S.gid || (SE.S.gid = newId());
  const baseMeta = SE.saveMeta;
  SE.saveMeta = () => { const m = JSON.parse(baseMeta()); m.gid = gid(); m.day = SE.S.day; return JSON.stringify(m); };

  // slot 0 belongs to another game: keep it as "Earlier autosave 1" (and push the older ones down)
  function rotate() {
    const m = STORE.meta(0); if (!m) return;
    const same = m.gid ? m.gid === gid() : m.company === SE.S.company; if (same) return;
    const j0 = STORE.load(0); if (!j0) return;
    for (let s = 93; s > 91; s--) { const j = STORE.load(s - 1), mm = STORE.meta(s - 1); if (j && mm) STORE.save(s, j, JSON.stringify(mm)); }
    STORE.save(91, j0, JSON.stringify(m));
  }
  let warned = false;
  SE.autosave = function (why) {
    if (!SE.S || !U.running) return false;
    try {
      rotate();
      const ok = STORE.save(0, SE.serialize(), SE.saveMeta()) !== false;
      if (!ok && !warned) { warned = true; U.h.toast('AUTOSAVE FAILED: the phone blocked or filled the storage. Save to a slot from the Menu.', 'bad'); }
      if (ok) { warned = false; U.lastSave = Date.now(); }
      return ok;
    } catch (e) { if (!warned) { warned = true; U.h.toast('AUTOSAVE FAILED: ' + e.message, 'bad'); } return false; }
  };
  SE.onMonth = () => SE.autosave('month');
  setInterval(() => { if (U.running && SE.S && !SE.S.over) SE.autosave('timer'); }, 30000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') SE.autosave('hidden'); });
  window.addEventListener('pagehide', () => SE.autosave('pagehide'));
  window.addEventListener('beforeunload', () => SE.autosave('unload'));
  // loading another game: protect the current autosave first
  const baseRestore = SE.restore;
  SE.restore = function (j) { const s = baseRestore(j); if (!SE.S.gid) SE.S.gid = newId(); return s; };

  /* ---------------------------------------------------------------- Continue button on the title screen */
  function newest() {
    let best = null;
    [0, 1, 2, 3, 91, 92, 93].forEach(s => { const m = STORE.meta(s); if (m && (!best || m.saved > best.m.saved)) best = { s, m }; });
    return best;
  }
  function refreshContinue() {
    const box = document.querySelector('#title .title-actions') || document.querySelector('.title-actions'); if (!box) return;
    let b = document.getElementById('contBtn'); const n = newest();
    if (!n) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'contBtn'; b.className = 'btn big acid'; b.dataset.act = 'loadSlot'; box.insertBefore(b, box.firstChild); }
    b.dataset.slot = n.s;
    b.innerHTML = '▶ Continue: ' + esc(n.m.company) + ' · ' + esc(n.m.date) + '<small style="display:block;font-size:11px;opacity:.75">saved ' + esc(new Date(n.m.saved).toLocaleString()) + '</small>';
  }
  const baseScreen = U.screen;
  U.screen = function (id) { baseScreen(id); if (id === 'title') refreshContinue(); };
  refreshContinue();
  const ts = document.querySelector('.title-actions') && document.querySelector('.title-actions').closest('.screen');
  if (ts && window.MutationObserver) new MutationObserver(() => { if (ts.classList.contains('on')) refreshContinue(); }).observe(ts, { attributes: true, attributeFilter: ['class'] });

  /* ---------------------------------------------------------------- keep the storage */
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(p => { if (!p) navigator.storage.persist(); }).catch(() => { }); } catch (e) { }

  /* ---------------------------------------------------------------- do not redraw while the player scrolls */
  const mark = () => { U.userScroll = performance.now(); };
  document.addEventListener('touchstart', mark, { passive: true, capture: true });
  document.addEventListener('touchmove', mark, { passive: true, capture: true });
  document.addEventListener('touchend', mark, { passive: true, capture: true });
  document.addEventListener('wheel', mark, { passive: true, capture: true });
})();
