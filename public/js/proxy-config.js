// Set your Wisp server address here (the server from `npm run wisp`).
window.HALO_PROXY = {
  enabled: true,
  wisp: 'wss://YOUR-WISP-HOST/wisp/',
  // strict: true keeps player frames blank until the proxy is ready, so nothing loads directly.
  strict: true,
};
