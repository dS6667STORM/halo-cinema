# Halo Cinema

Scramjet powers **only the posters** (image.tmdb.org images). Player iframes load directly, never through the proxy.
If the proxy can't start (or an image fails through it), posters fall back to loading directly.

## 1. Wisp server (VPS or any host with WebSockets)
    npm install
    npm run wisp          # :4000, put behind HTTPS so you get wss://host/wisp/

## 2. Point the site at it
Edit `public/js/proxy-config.js` and set `wisp` to your `wss://.../wisp/` address.

## 3. Deploy to Cloudflare
    npm install
    npm run deploy        # copies Scramjet/bare-mux/Epoxy into public/, then wrangler deploy

Local preview: `npm run dev`.
