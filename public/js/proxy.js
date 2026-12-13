/* Halo proxy layer: ONLY poster/backdrop images (image.tmdb.org) go through Scramjet over Wisp.
   Player iframes are never touched and always load directly. If the proxy isn't ready or an image fails, it falls back to the direct URL. */
(function () {
  var cfg = window.HALO_PROXY || {};
  if (!cfg.enabled || !('serviceWorker' in navigator)) return;
  var ready = false, failed = false, scramjet = null, held = [];
  var IMG_HOSTS = /^image\.tmdb\.org$/;

  function isPoster(u) {
    try { var x = new URL(u, location.href); return /^https?:$/.test(x.protocol) && IMG_HOSTS.test(x.hostname); }
    catch (e) { return false; }
  }
  function direct(img) {
    var o = img.dataset.haloOrig;
    if (o && img.getAttribute('src') !== o) img.setAttribute('src', o);
  }
  function handle(img) {
    if (img.tagName !== 'IMG' || img.dataset.haloDone) return;
    var src = img.getAttribute('src');
    if (!src || !isPoster(src)) return;
    if (failed) return;                              // proxy down: leave the image alone, it loads directly
    if (!ready) {                                    // hold until Scramjet is up
      img.dataset.haloOrig = src; img.removeAttribute('src'); held.push(img); return;
    }
    img.dataset.haloDone = '1'; img.dataset.haloOrig = src;
    img.addEventListener('error', function once() {
      img.removeEventListener('error', once);
      if (img.getAttribute('src') !== img.dataset.haloOrig) img.setAttribute('src', img.dataset.haloOrig); // fallback
    });
    img.setAttribute('src', scramjet.encodeUrl(src));
  }
  function scan(root) { (root || document).querySelectorAll('img').forEach(handle); }

  new MutationObserver(function (list) {
    list.forEach(function (m) {
      if (m.type === 'attributes' && m.target.tagName === 'IMG') {
        var cur = m.target.getAttribute('src');
        if (cur && cur.indexOf('/scramjet/service/') === -1 && cur !== m.target.dataset.haloOrig) m.target.dataset.haloDone = '';
        handle(m.target);
      }
      m.addedNodes && m.addedNodes.forEach(function (n) {
        if (n.nodeType === 1) { if (n.tagName === 'IMG') handle(n); else scan(n); }
      });
    });
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });

  function load(src) {
    return new Promise(function (ok, fail) {
      var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = fail; document.head.appendChild(s);
    });
  }
  function giveUp() { failed = true; held.splice(0).forEach(direct); }

  (async function init() {
    var timer = setTimeout(giveUp, 8000);            // never leave posters blank
    try {
      await load('/scramjet/scramjet.all.js');
      await load('/baremux/index.js');
      var C = $scramjetLoadController().ScramjetController;
      scramjet = new C({
        prefix: '/scramjet/service/',
        files: { wasm: '/scramjet/scramjet.wasm.wasm', all: '/scramjet/scramjet.all.js', sync: '/scramjet/scramjet.sync.js' },
      });
      await scramjet.init();
      await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      await navigator.serviceWorker.ready;
      var conn = new BareMux.BareMuxConnection('/baremux/worker.js');
      await conn.setTransport('/epoxy/index.mjs', [{ wisp: cfg.wisp }]);
      clearTimeout(timer);
      if (failed) return;
      ready = true;
      window.haloProxyUrl = function (u) { return scramjet.encodeUrl(u); };
      held.splice(0).forEach(function (i) { i.setAttribute('src', i.dataset.haloOrig); i.dataset.haloDone = ''; handle(i); });
      scan();
    } catch (e) {
      console.error('Halo proxy failed to start:', e);
      clearTimeout(timer); giveUp();
    }
  })();
})();
