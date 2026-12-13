# Halo Cinema

## 1. Wisp server (VPS or any host with WebSockets)
    npm install
    npm run wisp          # listens on :4000, put it behind HTTPS (e.g. Caddy or nginx) so you get wss://host/wisp/

## 2. Point the site at it
Edit `public/js/proxy-config.js` and set `wisp` to your `wss://.../wisp/` address.

## 3. Deploy the site to Cloudflare
    npm install
    npm run deploy        # copies Scramjet/bare-mux/Epoxy into public/, then wrangler deploy

Local preview: `npm run dev`.
Notes: written for Scramjet 1.x. If `npm install` pulls a newer major version, check its README for API changes in `public/sw.js` and `public/js/proxy.js`.
