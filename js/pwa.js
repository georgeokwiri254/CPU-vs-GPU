/* ============================================================================
 * SILICON EMPIRE - PWA runtime (Android / phone build only, loaded after ui.js)
 *  - offline: registers sw.js; shows a banner when a new version is ready
 *  - inspector bottom sheet: button + opens itself when you tap a chip on the board
 *  - two-finger pinch zoom on the motherboard
 *  - app sent to the background: pause and write the autosave (slot 0)
 * Saves use the browser storage path that ui.js already has (localStorage).
 * ==========================================================================*/
(function () {
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- offline + updates */
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    var bar = document.createElement('div'); bar.id = 'updBar';
    bar.innerHTML = '<span>A new version of Silicon Empire is ready. Save first, then update.</span><button class="btn sm acid">Update</button>';
    document.body.appendChild(bar);
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      // on the title screen nothing is being played, so a ready update is applied at once (no button needed)
      var onTitle = function () { var t = document.querySelector('.title-actions'); t = t && t.closest('.screen'); return !!(t && t.classList.contains('on')); };
      // only reload by itself on the title screen when nobody has touched the phone for 8 s, and say so (it used to make buttons vanish and come back)
      var lastTouch = 0; document.addEventListener('pointerdown', function () { lastTouch = Date.now(); }, true);
      function ready(w) {
        if (onTitle() && Date.now() - lastTouch > 8000) { bar.querySelector('span').textContent = 'Updating Silicon Empire to the new version…'; bar.querySelector('button').style.display = 'none'; bar.classList.add('on'); setTimeout(function () { w.postMessage('skipWaiting'); }, 1200); return; }
        bar.classList.add('on'); bar.querySelector('button').onclick = function () { try { if (window.SE && SE.autosave) SE.autosave('update'); } catch (e) { } w.postMessage('skipWaiting'); };
      }
      // look for a new version every time the app is opened or brought back to the front
      reg.update().catch(function () {});
      document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update().catch(function () {}); });
      if (reg.waiting && navigator.serviceWorker.controller) ready(reg.waiting);
      reg.addEventListener('updatefound', function () {
        var w = reg.installing; if (!w) return;
        w.addEventListener('statechange', function () { if (w.state === 'installed' && navigator.serviceWorker.controller) ready(w); });
      });
      setInterval(function () { reg.update().catch(function () {}); }, 30 * 60 * 1000);
      // "🔄 Check for updates" on the title screen: ask the server now, and apply a new version at once
      var apply = function (w) { try { if (window.SE && SE.autosave) SE.autosave('update'); } catch (e) { } w.postMessage('skipWaiting'); };
      var addBtn = function () {
        var box = document.querySelector('.title-actions'); if (!box || $('updChk')) return;
        var b = document.createElement('button'); b.id = 'updChk'; b.className = 'btn big'; b.textContent = '🔄 Check for updates'; box.appendChild(b);
        b.onclick = function () {
          if (reg.waiting) return apply(reg.waiting);
          b.textContent = '🔄 Checking…'; b.disabled = true;
          reg.update().then(function () {
            var w = reg.installing || reg.waiting;
            if (!w) { b.textContent = '✅ You have the latest version'; b.disabled = false; setTimeout(function () { b.textContent = '🔄 Check for updates'; }, 4000); return; }
            b.textContent = '⬇️ Downloading the update…';
            var go = function () { if (w.state === 'installed') apply(w); };
            if (w.state === 'installed') go(); else w.addEventListener('statechange', go);
          }).catch(function () { b.textContent = '⚠️ Offline: try again later'; b.disabled = false; });
        };
      };
      addBtn(); setTimeout(addBtn, 1500);
      // version label under the title buttons, so you can see which build the phone runs
      var showVer = function () {
        var sw = navigator.serviceWorker.controller; if (!sw || !window.MessageChannel) return;
        var ch = new MessageChannel();
        ch.port1.onmessage = function (e) {
          var box = document.querySelector('.title-actions'); if (!box || !e.data) return;
          var v = $('appVer'); if (!v) { v = document.createElement('div'); v.id = 'appVer'; v.style.cssText = 'text-align:center;opacity:.55;font-size:12px;margin-top:6px'; box.appendChild(v); }
          v.textContent = 'Version ' + e.data;
        };
        sw.postMessage('version', [ch.port2]);
      };
      showVer(); setTimeout(showVer, 1500);
    }).catch(function () {});
    var reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (!reloaded) { reloaded = true; location.reload(); } });
  }

  /* ---------- inspector bottom sheet */
  var btn = document.createElement('button'); btn.id = 'sheetBtn';
  document.body.appendChild(btn);
  function sheet(open) { document.body.classList.toggle('sheet', open); btn.textContent = open ? '✕ Close' : '◧ Inspector'; }
  sheet(false);
  btn.addEventListener('click', function () { var open = !document.body.classList.contains('sheet'); sheet(open); if (!open && window.BOARD && BOARD.reset) { BOARD.reset(); BOARD.draw(true); } });
  // zoom the board onto the part you tapped, so it stays visible above the inspector
  function focusPart(id) {
    try {
      var el = document.querySelector('#boardSvg .hot[data-id="' + id + '"]'); if (!el || !window.BOARD) return;
      var bb = el.getBBox(), vb = BOARD.svg.viewBox.baseVal;
      var k = Math.max(1.3, Math.min(3, Math.min(vb.width / (bb.width * 2.6), vb.height / (bb.height * 2.6))));
      BOARD.view = { k: k, tx: vb.x + vb.width / 2 - k * (bb.x + bb.width / 2), ty: vb.y + vb.height / 2 - k * (bb.y + bb.height / 2) };
      BOARD.draw(true); if (BOARD.apply) BOARD.apply();
    } catch (err) { }
  }
  // tapping a chip on the board (drawn board or real photo) opens the inspector
  document.addEventListener('click', function (e) {
    var hot = e.target.closest && e.target.closest('#boardSvg .hot');
    if (hot || (e.target.closest && e.target.closest('#photoHot div'))) { var hid = hot && hot.dataset.id; setTimeout(function () { sheet(true); if (hid && window.matchMedia('(max-width: 900px)').matches) setTimeout(function () { focusPart(hid); }, 280); }, 0); }
    if (e.target.closest && e.target.closest('#tabs button')) sheet(false);
  }, true);   // capture phase: the board redraws itself during the normal click

  /* ---------- the board sits at the top of the screen on phones (not floating in the middle) */
  function boardTop() { var bsvg = $('boardSvg'); if (bsvg) bsvg.setAttribute('preserveAspectRatio', window.matchMedia('(max-width: 900px)').matches ? 'xMidYMin meet' : 'xMidYMid meet'); }
  boardTop(); window.addEventListener('resize', boardTop);

  /* ---------- pinch zoom on the motherboard: zoom around the fingers and follow them, one update per frame */
  var wrap = $('boardWrap'), svg = $('boardSvg'), pinch = null, raf = 0;
  function svgPt(x, y) { var pp = svg.createSVGPoint(); pp.x = x; pp.y = y; return pp.matrixTransform(svg.getScreenCTM().inverse()); }
  function dist(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
  function mid(t) { return { x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 }; }
  if (wrap && svg) {
    wrap.addEventListener('touchstart', function (e) { if (e.touches.length === 2) pinch = { d: dist(e.touches), m: mid(e.touches) }; }, { passive: true });
    wrap.addEventListener('touchmove', function (e) {
      if (!pinch || e.touches.length !== 2 || !window.BOARD || !BOARD.zoom) return;
      e.preventDefault();
      var d = dist(e.touches), m = mid(e.touches);
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0; if (!pinch) return;
        var f = d / pinch.d, a = svgPt(pinch.m.x, pinch.m.y), b = svgPt(m.x, m.y);
        BOARD.view.tx += b.x - a.x; BOARD.view.ty += b.y - a.y;   // follow the fingers
        if (Math.abs(f - 1) > 0.01) BOARD.zoom(f, b); else if (BOARD.apply) BOARD.apply();
        pinch.d = d; pinch.m = m;
      });
    }, { passive: false });
    wrap.addEventListener('touchend', function (e) { if (e.touches.length < 2) pinch = null; });
    wrap.addEventListener('touchcancel', function () { pinch = null; });
  }
  /* ---------- phones held upright: start the board a bit bigger (zoomed 1.4x, centred, top) */
  function phoneView() {
    var vb = svg && svg.viewBox.baseVal, k = window.matchMedia('(max-width: 600px) and (orientation: portrait)').matches ? 1.4 : 1;
    if (!vb || k === 1) return { k: 1, tx: 0, ty: 0 };
    return { k: k, tx: (vb.x + vb.width / 2) * (1 - k), ty: vb.y * (1 - k) };
  }
  if (window.BOARD) BOARD.defaultView = phoneView;

  /* ---------- background: pause + autosave */
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'hidden' || !window.UI || !UI.running || !window.SE || !SE.S) return;
    var pause = document.querySelector('#speed [data-speed="0"]'); if (pause && UI.speed) pause.click();
    try { UI.STORE.save(0, SE.serialize(), SE.saveMeta()); } catch (err) { }
  });
})();
