/* ============================================================================
 * SILICON EMPIRE - sync your game between PC and phone through GitHub
 *  Uses YOUR private GitHub repository (e.g. silicon-empire-saves) and a fine-grained
 *  token that can only read/write that one repository. Nothing else is contacted: the
 *  page's security policy allows only api.github.com.
 *  In the repo:  games/<game id>.json  = the full save of each company (one file per game)
 *                latest.json           = which game was played last, where and when
 *  UPLOAD: every 3 minutes of play, when the app goes to the background, on
 *          "Save & exit", and with "☁️ Sync now". A game is never uploaded over a NEWER
 *          copy of the same company (so an old phone save cannot wipe PC progress).
 *  LOAD:   "☁️ Load synced game" (title screen and Menu) downloads the latest game into
 *          the "Synced save" slot (89) and loads it.
 *  The token stays on this device (browser storage); it is never put in a save file.
 * ==========================================================================*/
(function () {
  const U = window.UI; if (!U) return;
  const H = U.h, esc = H.esc, STORE = U.STORE, SLOT = 89, KEY = 'se_sync';
  let C = {};
  try { C = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { C = {}; }
  const saveC = () => { try { localStorage.setItem(KEY, JSON.stringify(C)); } catch (e) { } };
  const ready = () => !!(C.repo && C.token);
  const dev = () => C.device || (window.desktop ? 'PC' : 'Phone');
  const b64e = (s) => btoa(unescape(encodeURIComponent(s)));
  const b64d = (s) => decodeURIComponent(escape(atob(String(s).replace(/\s/g, ''))));
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const api0 = (path, opt) => fetch('https://api.github.com/repos/' + C.repo + '/contents/' + path, Object.assign({ cache: 'no-store' }, opt, { headers: Object.assign({ Authorization: 'Bearer ' + C.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, (opt && opt.headers) || {}) }));
  // retry network failures (no answer at all) up to 3 times; GitHub's own errors (401/403/404/409…) are returned as they are
  async function api(path, opt) {
    for (let i = 0; ; i++) {
      try { return await api0(path, opt); }
      catch (e) { if (i >= 3) throw new Error('no connection to GitHub (' + (e && e.message || 'network error') + '). Check the internet connection; it will try again'); await wait([1500, 4000, 9000][i]); }
    }
  }
  // the save is packed with gzip (about 10x smaller: faster and safer on a phone connection)
  const canZip = typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';
  const u8b64 = (u) => { let b = ''; for (let i = 0; i < u.length; i += 0x8000) b += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(b); };
  async function zip(text) { const st = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip')); return u8b64(new Uint8Array(await new Response(st).arrayBuffer())); }
  async function unzip(b64) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }
  async function saveOf(env) { if (env.save != null) return env.save; if (env.savez) { if (!canZip) throw new Error('this browser cannot unpack the synced save (update it)'); return await unzip(env.savez); } throw new Error('the synced file has no save in it'); }
  async function getFile(path) {
    const r = await api(path); if (r.status === 404) return null;
    if (!r.ok) throw new Error(r.status === 401 ? 'token refused (check it)' : r.status === 403 ? 'no permission (token needs Contents: read & write on this repo)' : 'GitHub error ' + r.status);
    const j = await r.json(); let text = j.content ? b64d(j.content) : null;
    // files over 1 MB come without content: ask api.github.com for the raw file (works up to 100 MB; raw.githubusercontent.com is blocked by the page's security policy)
    if (!text) { const rr = await api(path, { headers: { Accept: 'application/vnd.github.raw' } }); if (!rr.ok) throw new Error('GitHub error ' + rr.status + ' reading ' + path); text = await rr.text(); }
    return { sha: j.sha, text };
  }
  async function putFile(path, text, msg, sha) {
    const body = { message: msg, content: b64e(text) }; if (sha) body.sha = sha;
    let r = await api(path, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (r.status === 409 || r.status === 422) { const f = await getFile(path); if (f) body.sha = f.sha; r = await api(path, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
    if (!r.ok) throw new Error(r.status === 404 ? 'repository not found (create it first, private)' : r.status === 401 ? 'token refused' : r.status === 403 ? 'no write permission' : 'GitHub error ' + r.status);
    return (await r.json()).content.sha;
  }
  const shas = {}, cloudDay = {};
  let busy = false, lastUp = 0;
  U.syncState = { msg: '', when: C.lastUp || 0 };
  async function upload(why, quiet) {
    if (!ready() || !SE.S || !U.running || busy) return false;
    const S = SE.S, gid = S.gid; if (!gid) return false;
    busy = true;
    try {
      const path = 'games/' + gid + '.json';
      if (cloudDay[gid] == null) { const f = await getFile(path); if (f) { shas[path] = f.sha; try { cloudDay[gid] = JSON.parse(f.text).meta.day || 0; } catch (e) { cloudDay[gid] = 0; } } else cloudDay[gid] = -1; }
      if (cloudDay[gid] > S.day) { U.syncState.msg = 'GitHub has a newer copy of ' + S.company + ' (further in time): not uploaded. Use ☁️ Load synced game.'; if (!quiet) H.toast(U.syncState.msg, 'bad'); return false; }
      const meta = JSON.parse(SE.saveMeta()), env0 = ({ app: 'silicon-empire', v: 1, exported: new Date().toISOString(), from: dev(), meta, save: SE.serialize() }); if (canZip) { try { env0.savez = await zip(env0.save); delete env0.save; } catch (e) { } }
      const env = JSON.stringify(env0);
      shas[path] = await putFile(path, env, S.company + ' · ' + meta.date + ' (' + dev() + ')', shas[path]);
      cloudDay[gid] = S.day;
      const ptr = JSON.stringify({ gid, company: S.company, date: meta.date, day: S.day, cash: meta.cash, savedAt: Date.now(), device: dev() });
      const lp = await getFile('latest.json').catch(() => null);
      await putFile('latest.json', ptr, 'latest: ' + S.company + ' (' + dev() + ')', lp && lp.sha);
      lastUp = Date.now(); C.lastUp = lastUp; saveC();
      U.syncState.msg = '☁️ Synced ' + new Date(lastUp).toLocaleTimeString() + ' (' + S.company + ' · ' + meta.date + ')';
      if (!quiet) H.toast(U.syncState.msg, 'good');
      return true;
    } catch (e) { U.syncState.msg = 'Sync failed: ' + e.message + ' (' + SYNC_VER + ', press 🩺 Test)'; if (!quiet) H.toast(U.syncState.msg, 'bad'); return false; }
    finally { busy = false; }
  }
  async function latest() { const f = await getFile('latest.json'); return f ? JSON.parse(f.text) : null; }
  async function loadSynced(force) {
    if (!ready()) return setup();
    try {
      H.toast('☁️ Checking GitHub…', 'info');
      const p = await latest(); if (!p) return H.toast('No synced game on GitHub yet. Play on the other device and press ☁️ Sync now there.', 'bad');
      // a local copy of the same company that is further ahead? ask first
      const local = [0, 1, 2, 3, 89, 90, 91, 92, 93].map(s => STORE.meta(s)).filter(m => m && m.gid === p.gid).sort((a, b) => (b.day || 0) - (a.day || 0))[0];
      if (!force && local && (local.day || 0) > p.day) {
        return H.modal(`<h2>☁️ Your copy is further ahead</h2><p>This device has <b>${esc(local.company)} · ${esc(local.date)}</b>, but GitHub has an older point: <b>${esc(p.date)}</b> (from ${esc(p.device)}).</p><div class="row-actions"><button class="btn" data-act="closeModal">Keep mine</button><button class="btn gold" data-act="syncLoadForce">Load the older synced game</button></div>`);
      }
      const f = await getFile('games/' + p.gid + '.json'); if (!f) return H.toast('The synced game file is missing on GitHub.', 'bad');
      const env = JSON.parse(f.text); shas['games/' + p.gid + '.json'] = f.sha; cloudDay[p.gid] = p.day;
      const saveText = await saveOf(env);
      if (STORE.save(SLOT, saveText, JSON.stringify(Object.assign({}, env.meta, { saved: Date.now() }))) === false) return H.toast('Could not store the synced game (storage full?).', 'bad');
      H.closeModal(); H.toast('☁️ Loaded ' + p.company + ' · ' + p.date + ' (synced from ' + p.device + ').', 'good');
      U.ACT.loadSlot({ dataset: { slot: SLOT } });
    } catch (e) { H.toast('Could not load from GitHub: ' + e.message + ' (' + SYNC_VER + ', press 🩺 Test in Menu)', 'bad'); }
  }
  function setup() {
    H.modal(`<h2>☁️ Sync with GitHub</h2>
      <p class="muted" style="font-size:12.5px">One-time setup on each device (PC and phone):</p>
      <ol style="font-size:12.5px;line-height:1.6"><li>On github.com create a <b>private</b> repository, e.g. <b class="c">silicon-empire-saves</b> (tick “Add a README”).</li>
      <li>Settings → Developer settings → <b>Fine-grained tokens</b> → Generate: Repository access = <b>Only select repositories</b> → that repository; Permissions → <b>Contents: Read and write</b>. Copy the token.</li>
      <li>Paste both below and press Connect. Do the same on the other device (same repository, same or another token).</li></ol>
      <div class="fld"><small>Repository (owner/name)</small><input id="syRepo" value="${esc(C.repo || 'georgeokwiri254/silicon-empire-saves')}" style="width:100%"></div>
      <div class="fld"><small>Token (stays on this device only)</small><input id="syTok" type="password" value="${esc(C.token || '')}" placeholder="github_pat_…" style="width:100%"></div>
      <div class="fld"><small>This device's name</small><input id="syDev" value="${esc(dev())}" style="width:200px"></div>
      <div class="row-actions"><button class="btn" data-act="closeModal">Cancel</button>${ready() ? '<button class="btn red" data-act="syncOff">Disconnect</button>' : ''}<button class="btn cyan" data-act="syncSave">Connect &amp; test</button></div>${ready() ? '<div class="row-actions"><button class="btn sm" data-act="syncTest">🩺 Test connection step by step</button></div>' : ''}
      <p class="muted" style="font-size:11px">Only api.github.com is contacted. The token is kept in this app's storage on this device, never in a save file. A fine-grained token limited to one repository cannot touch your other repositories.</p>`);
  }
  async function connect() {
    C.repo = (document.getElementById('syRepo').value || '').trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '');
    C.token = (document.getElementById('syTok').value || '').trim(); C.device = (document.getElementById('syDev').value || '').trim() || dev();
    if (!/^[\w.-]+\/[\w.-]+$/.test(C.repo) || !C.token) return H.toast('Enter the repository as owner/name and paste the token.', 'bad');
    try {
      const r = await fetch('https://api.github.com/repos/' + C.repo, { headers: { Authorization: 'Bearer ' + C.token, Accept: 'application/vnd.github+json' }, cache: 'no-store' });
      if (!r.ok) throw new Error(r.status === 404 ? 'repository not found, or the token cannot see it' : r.status === 401 ? 'token refused' : 'GitHub error ' + r.status);
      const j = await r.json(); if (j.permissions && !j.permissions.push) throw new Error('the token can read but not write this repository');
      saveC(); H.closeModal(); H.toast('☁️ Connected to ' + C.repo + (j.private ? ' (private)' : ' (WARNING: this repository is PUBLIC)'), j.private ? 'good' : 'bad');
      if (SE.S && U.running) upload('connect');
      refreshTitle();
    } catch (e) { H.toast('Not connected: ' + e.message, 'bad'); }
  }
  /* ---------------------------------------------------------------- connection test: which step fails, with the exact error */
  const SYNC_VER = 'sync 3';
  async function diagnose() {
    const rows = [], show = (done) => H.modal('<h2>🩺 Sync connection test</h2><p class="muted" style="font-size:12px">' + SYNC_VER + ' · ' + esc(dev()) + ' · online: ' + (navigator.onLine ? 'yes' : 'NO') + ' · page: ' + esc(location.origin) + '</p><table class="t" style="font-size:12px"><tr><th>Step</th><th>Result</th></tr>' + rows.map(r => '<tr><td>' + esc(r[0]) + '</td><td style="color:' + (r[1] ? 'var(--acid,#9f6)' : 'var(--red,#f66)') + '">' + (r[1] ? '✓ ' : '✗ ') + esc(r[2]) + '</td></tr>').join('') + '</table>' + (done ? '<p class="muted" style="font-size:11.5px">Take a screenshot of this and send it.</p><div class="row-actions"><button class="btn" data-act="closeModal">Close</button><button class="btn cyan" data-act="syncSetup">Settings</button></div>' : '<p class="muted">testing…</p>'));
    const step = async (name, fn) => { try { const m = await fn(); rows.push([name, true, m || 'ok']); show(false); return true; } catch (e) { rows.push([name, false, (e && (e.name + ': ' + e.message)) || String(e)]); show(false); return false; } };
    show(false);
    const tok = C.token || '';
    rows.push(['Settings', !!(C.repo && tok), 'repo "' + (C.repo || '-') + '", token ' + (tok ? tok.length + ' chars, starts ' + tok.slice(0, 11) + '…' + (/^[\x21-\x7e]+$/.test(tok) ? '' : ' (HAS ODD CHARACTERS: paste it again)') : 'missing')]);
    await step('1. Reach api.github.com (no token)', async () => { const r = await fetch('https://api.github.com/zen', { cache: 'no-store' }); return 'HTTP ' + r.status; });
    if (tok) {
      await step('2. Token + repository', async () => { const r = await fetch('https://api.github.com/repos/' + C.repo, { headers: { Authorization: 'Bearer ' + tok, Accept: 'application/vnd.github+json' }, cache: 'no-store' }); if (!r.ok) throw new Error('HTTP ' + r.status); const j = await r.json(); return 'HTTP 200, ' + (j.private ? 'private' : 'PUBLIC') + ', write: ' + (j.permissions ? j.permissions.push : '?'); });
      let p = null;
      await step('3. Read latest.json', async () => { const f = await getFile('latest.json'); if (!f) return 'not there yet'; p = JSON.parse(f.text); return p.company + ' · ' + p.date + ' from ' + p.device; });
      if (p) await step('4. Download the game (' + p.gid + ')', async () => { const t0 = Date.now(), f = await getFile('games/' + p.gid + '.json'); if (!f) throw new Error('file missing'); const env = JSON.parse(f.text), sv = await saveOf(env); return Math.round(f.text.length / 1024) + ' KB in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s, save ' + Math.round(sv.length / 1024) + ' KB' + (env.savez ? ' (packed)' : ''); });
      await step('5. Write test (sync-test.txt)', async () => { const f = await getFile('sync-test.txt').catch(() => null); await putFile('sync-test.txt', 'test from ' + dev() + ' ' + new Date().toISOString(), 'sync test (' + dev() + ')', f && f.sha); return 'written'; });
    }
    show(true);
  }
  /* ---------------------------------------------------------------- automatic uploads */
  setInterval(() => { if (ready() && U.running && SE.S && !SE.S.over && Date.now() - lastUp > 180000) upload('timer', true); }, 30000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && ready() && U.running && /^Sync failed/.test(U.syncState.msg || '')) setTimeout(() => upload('retry', true), 2000); if (document.visibilityState === 'hidden' && ready() && U.running && Date.now() - lastUp > 20000) upload('hidden', true); });
  const baseQuit = U.ACT.quitTitle; if (baseQuit) U.ACT.quitTitle = function () { if (ready() && U.running) upload('exit', true); return baseQuit.apply(this, arguments); };
  /* ---------------------------------------------------------------- buttons */
  Object.assign(U.ACT, { syncNow: () => ready() ? upload('manual') : setup(), syncLoad: () => loadSynced(false), syncLoadForce: () => loadSynced(true), syncSetup: () => setup(), syncSave: () => connect(), syncTest: () => diagnose(),
    syncOff: () => { C = {}; saveC(); H.closeModal(); H.toast('Sync disconnected on this device (the token was removed).', 'good'); refreshTitle(); } });
  U.SLOT_NAMES = Object.assign(U.SLOT_NAMES || {}, { 89: 'Synced save' });
  const box = () => `<div class="syncbox"><h4 class="muted" style="margin:14px 0 6px">☁️ SYNC PC ⇄ PHONE (GITHUB)</h4>
    ${ready() ? `<div class="row-btns"><button class="btn gold" data-act="syncLoad">☁️ Load synced game</button>${SE.S && U.running ? '<button class="btn acid" data-act="syncNow">☁️ Sync now</button>' : ''}<button class="btn sm" data-act="syncSetup">Settings</button><button class="btn sm" data-act="syncTest">🩺 Test</button></div>
      <p class="muted" style="font-size:11.5px;margin:6px 0 0">${esc(U.syncState.msg || (C.lastUp ? 'Last upload from this device: ' + new Date(C.lastUp).toLocaleString() : 'Connected to ' + C.repo + '. Uploads every 3 minutes of play and when you leave.'))}</p>`
      : `<div class="row-btns"><button class="btn cyan" data-act="syncSetup">☁️ Set up GitHub sync</button></div><p class="muted" style="font-size:11.5px;margin:6px 0 0">Keep one game on both PC and phone, through your own private GitHub repository.</p>`}</div>`;
  const addBox = () => {
    const b = document.getElementById('modalBody'); if (!b || b.querySelector('.syncbox')) return;
    const h2 = b.querySelector('h2'); if (!h2 || !/^(Menu|Load game)$/.test(h2.textContent.trim())) return;
    const d = document.createElement('div'); d.innerHTML = box(); const x = b.querySelector('.xfer');
    if (x) x.parentNode.insertBefore(d.firstChild, x); else b.appendChild(d.firstChild);
  };
  const mb = document.getElementById('modalBody'); if (mb && window.MutationObserver) new MutationObserver(addBox).observe(mb, { childList: true });
  // title screen: a "Load synced game" button under Continue
  async function refreshTitle() {
    const bx = document.querySelector('.title-actions'); if (!bx) return;
    let b = document.getElementById('syncBtn');
    if (!ready()) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'syncBtn'; b.className = 'btn big gold'; b.dataset.act = 'syncLoad'; const c = document.getElementById('contBtn'); bx.insertBefore(b, c ? c.nextSibling : bx.firstChild); }
    b.innerHTML = '☁️ Load synced game<small style="display:block;font-size:11px;opacity:.75">checking GitHub…</small>';
    try { const p = await latest(); b.innerHTML = '☁️ Load synced game' + (p ? `<small style="display:block;font-size:11px;opacity:.75">${esc(p.company)} · ${esc(p.date)} · from ${esc(p.device)}, ${new Date(p.savedAt).toLocaleString()}</small>` : '<small style="display:block;font-size:11px;opacity:.75">nothing synced yet</small>'); }
    catch (e) { b.innerHTML = '☁️ Load synced game<small style="display:block;font-size:11px;opacity:.75">offline or not reachable</small>'; }
  }
  const baseScreen = U.screen; U.screen = function (id) { baseScreen.apply(this, arguments); if (id === 'title') refreshTitle(); };
  refreshTitle();
  U.sync = { upload, loadSynced, latest, config: () => ({ repo: C.repo, device: dev(), ready: ready() }), configure: (c) => { Object.assign(C, c); saveC(); refreshTitle(); } };
})();
