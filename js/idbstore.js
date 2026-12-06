/* ============================================================================
 * SILICON EMPIRE - phone / browser saves in IndexedDB (loaded right after ui.js)
 *  localStorage holds only ~5 MB per site; saves are ~1-2 MB each, so a few slots filled it
 *  ("storage full"). Save FILES now live in IndexedDB (hundreds of MB); the small save
 *  summaries (meta) stay in localStorage so the title screen can list them instantly.
 *  U.STORE keeps the same synchronous API: an in-memory copy of every save is loaded from
 *  IndexedDB at start-up, and every save is written to IndexedDB in the background.
 *  Old saves in localStorage are copied over and removed only after the copy is confirmed.
 *  The desktop app (window.desktop) is not affected: it saves files on disk.
 * ==========================================================================*/
(function () {
  const U = window.UI; if (!U || !U.STORE || window.desktop || !window.indexedDB) return;
  const STORE = U.STORE, base = { save: STORE.save, load: STORE.load, meta: STORE.meta };
  const cache = new Map(); let db = null, failed = false;
  STORE.isReady = false;
  const tx = (mode) => db.transaction('saves', mode).objectStore('saves');
  const put = (slot, json) => new Promise((res) => { try { const t = db.transaction('saves', 'readwrite'); t.objectStore('saves').put(json, 'slot' + slot); t.oncomplete = () => res(true); t.onerror = t.onabort = () => res(false); } catch (e) { res(false); } });
  STORE.ready = new Promise((resolve) => {
    let req; try { req = indexedDB.open('silicon-empire', 1); } catch (e) { failed = true; return resolve(false); }
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('saves')) req.result.createObjectStore('saves'); };
    req.onerror = req.onblocked = () => { failed = true; resolve(false); };
    req.onsuccess = () => {
      db = req.result;
      const all = tx('readonly'), keys = all.getAllKeys(), vals = all.getAll();
      vals.onsuccess = async () => {
        (keys.result || []).forEach((k, i) => cache.set(String(k), vals.result[i]));
        // move old localStorage saves into IndexedDB, then free the space
        const old = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^se_slot\d+$/.test(k)) old.push(k); } } catch (e) { }
        for (const k of old) {
          const slot = k.slice(7), j = localStorage.getItem(k); if (!j) continue;
          if (!cache.has('slot' + slot)) { cache.set('slot' + slot, j); if (!(await put(slot, j))) continue; }
          try { localStorage.removeItem(k); } catch (e) { }
        }
        STORE.isReady = true; resolve(true);
        try { if (U.screen && document.querySelector('.screen.on .title-actions')) U.screen('title'); } catch (e) { }   // refresh Continue / sync buttons
      };
      vals.onerror = () => { failed = true; resolve(false); };
    };
  });
  STORE.save = function (slot, json, meta) {
    if (failed || !db) return base.save(slot, json, meta);
    try { localStorage.setItem('se_meta' + slot, meta); } catch (e) { return false; }   // summary: a few hundred bytes
    cache.set('slot' + slot, json); put(slot, json).then(ok => { if (!ok && U.h) U.h.toast('Saving failed: the phone refused more storage. Free some space on the phone.', 'bad'); });
    try { localStorage.removeItem('se_slot' + slot); } catch (e) { }
    return true;
  };
  STORE.load = function (slot) {
    if (cache.has('slot' + slot)) return cache.get('slot' + slot);
    return base.load(slot);                       // not moved yet (or IndexedDB unavailable)
  };
  STORE.remove = function (slot) { cache.delete('slot' + slot); try { localStorage.removeItem('se_slot' + slot); localStorage.removeItem('se_meta' + slot); } catch (e) { } if (db) try { tx('readwrite').delete('slot' + slot); } catch (e) { } };
  // tapping Continue / Load in the first instant after start: wait until the saves are read
  const baseLoadSlot = U.ACT && U.ACT.loadSlot;
  if (baseLoadSlot) U.ACT.loadSlot = function (el) { if (STORE.isReady || failed) return baseLoadSlot.apply(this, arguments); const a = arguments, t = this; STORE.ready.then(() => baseLoadSlot.apply(t, a)); };
  // ask the browser to keep this storage when the phone runs low on space
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); } catch (e) { }
  U.storageInfo = async () => { try { const e = await navigator.storage.estimate(); return { used: e.usage, quota: e.quota }; } catch (e) { return null; } };
})();
