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
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      function ready(w) { bar.classList.add('on'); bar.querySelector('button').onclick = function () { w.postMessage('skipWaiting'); }; }
      if (reg.waiting && navigator.serviceWorker.controller) ready(reg.waiting);
      reg.addEventListener('updatefound', function () {
        var w = reg.installing; if (!w) return;
        w.addEventListener('statechange', function () { if (w.state === 'installed' && navigator.serviceWorker.controller) ready(w); });
      });
      setInterval(function () { reg.update().catch(function () {}); }, 30 * 60 * 1000);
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
      BOARD.draw(true);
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

  /* ---------- pinch zoom on the motherboard */
  var wrap = $('boardWrap'), svg = $('boardSvg'), pinch = null;
  function svgPt(x, y) { var p = svg.createSVGPoint(); p.x = x; p.y = y; return p.matrixTransform(svg.getScreenCTM().inverse()); }
  function dist(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
  if (wrap && svg) {
    wrap.addEventListener('touchstart', function (e) { if (e.touches.length === 2) pinch = { d: dist(e.touches) }; }, { passive: true });
    wrap.addEventListener('touchmove', function (e) {
      if (!pinch || e.touches.length !== 2 || !window.BOARD || !BOARD.zoom) return;
      e.preventDefault();
      var d = dist(e.touches), f = d / pinch.d; if (Math.abs(f - 1) < 0.02) return;
      var mx = (e.touches[0].clientX + e.touches[1].clientX) / 2, my = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      BOARD.zoom(f, svgPt(mx, my)); pinch.d = d;
    }, { passive: false });
    wrap.addEventListener('touchend', function (e) { if (e.touches.length < 2) pinch = null; });
  }

  /* ---------- background: pause + autosave */
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'hidden' || !window.UI || !UI.running || !window.SE || !SE.S) return;
    var pause = document.querySelector('#speed [data-speed="0"]'); if (pause && UI.speed) pause.click();
    try { UI.STORE.save(0, SE.serialize(), SE.saveMeta()); } catch (err) { }
  });
})();
