// İnternetsiz açılma testi: önce çevrimiçi aç, sonra ağı kes ve yeniden yükle.
import puppeteer from 'puppeteer-core';
import { CHROME } from './ortak.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const u = decodeURI(q.url.split('?')[0]); const f = path.join(path.resolve('.'), u === '/' ? 'index.html' : u); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(f)] || 'text/plain' }); r.end(d); }); }).listen(5303);
const b = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox'] }); const s = await b.newPage();
await s.goto('http://localhost:5303/'); await s.evaluate(() => navigator.serviceWorker.ready); await new Promise(r => setTimeout(r, 1500));
const man = await s.evaluate(async () => (await fetch('manifest.webmanifest')).json());
await s.setOfflineMode(true); await s.reload({ waitUntil: 'domcontentloaded' }); await new Promise(r => setTimeout(r, 800));
const ok = await s.evaluate(() => !!document.querySelector('#kartGunluk')?.textContent && !!window.WF);
console.log('manifest:', man.short_name === 'Word Flux' && man.icons.length === 3, '· internetsiz açılış:', ok);
await b.close(); srv.close(); process.exit(ok ? 0 : 1);
