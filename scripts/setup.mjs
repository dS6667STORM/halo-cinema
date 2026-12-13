// Copies the Scramjet, bare-mux and Epoxy browser bundles into public/ so Cloudflare serves them.
import { cpSync, existsSync, mkdirSync } from 'node:fs';
const jobs = [
  ['node_modules/@mercuryworkshop/scramjet/dist', 'public/scramjet'],
  ['node_modules/@mercuryworkshop/bare-mux/dist', 'public/baremux'],
  ['node_modules/@mercuryworkshop/epoxy-transport/dist', 'public/epoxy'],
];
for (const [from, to] of jobs) {
  if (!existsSync(from)) { console.error('Missing ' + from + '. Run: npm install'); process.exit(1); }
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
  console.log('copied', from, '->', to);
}
