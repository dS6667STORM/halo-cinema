/* Halo proxy layer: sends external iframes (the player servers) through Scramjet over Wisp. */
(function () {
  var cfg = window.HALO_PROXY || {};
  if (!cfg.enabled || !('serviceWorker' in navigator)) return;
  var ready = false, scramjet = null, queue = [];

  function isExternal(u) {
    try { var x = new URL(u, location.href); return /^https?:$/.test(x.protocol) && x.origin !== location.origin; }
    catch (e) { return false; }
  }
  function proxied(frame) {
    var src = frame.getAttribute('src');
    if (!src || frame.dataset.haloProxied === src || !isExternal(src)) return;
    if (!ready) {
      if (cfg.strict) { frame.dataset.haloPending = src; frame.removeAttribute('src'); queue.push(frame); }
      return;
    }
    var out = scramjet.encodeUrl(src);
    frame.dataset.haloProxied = out;
    frame.setAttribute('src', out);
  }
  function scan(root) { (root || document).querySelectorAll('iframe').forEach(proxied); }

  new MutationObserver(function (list) {
    list.forEach(function (m) {
      if (m.type === 'attributes' && m.target.tagName === 'IFRAME') proxied(m.target);
      m.addedNodes && m.addedNodes.forEach(function (n) {
        if (n.nodeType === 1) { if (n.tagName === 'IFRAME') proxied(n); else scan(n); }
      });
    });
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });

  function load(src) {
    return new Promise(function (ok, fail) {
      var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = fail; document.head.appendChild(s);
    });
  }

  (async function init() {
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
      ready = true;
      queue.splice(0).forEach(function (f) { var s = f.dataset.haloPending; if (s) { f.setAttribute('src', s); } });
      scan();
      window.haloProxyUrl = function (u) { return scramjet.encodeUrl(u); };
    } catch (e) {
      console.error('Halo proxy failed to start:', e);
    }
  })();
})();
