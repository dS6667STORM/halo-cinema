// Wisp server (run on a VPS or any host that allows long-lived WebSockets; NOT on Cloudflare Workers).
// Listens on PORT (default 4000). Point js/proxy-config.js at wss://your-host/wisp/
import http from 'node:http';
import wisp from 'wisp-server-node';

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'text/plain' });
  res.end('Halo Wisp server is running');
});
server.on('upgrade', (req, socket, head) => {
  if (req.url && req.url.endsWith('/wisp/')) wisp.routeRequest(req, socket, head);
  else socket.end();
});
const port = process.env.PORT || 4000;
server.listen(port, () => console.log('Wisp listening on :' + port));
