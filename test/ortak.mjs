// Testler için ortak: yerel sunucu + Chrome. Yazı tipleri yüklüyse (npm i) Google Fonts yerine yerel kopyalar kullanılır.
import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const KOK = path.resolve(new URL('..', import.meta.url).pathname);
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
export function sunucu(port) {
  return http.createServer((q, r) => {
    const u = decodeURI(q.url.split('?')[0]), f = path.join(KOK, u === '/' ? 'index.html' : u);
    if (!f.startsWith(KOK)) { r.writeHead(403); return r.end(); }
    fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TIP[path.extname(f)] || 'text/plain' }); r.end(d); });
  }).listen(port);
}
export const CHROME = [process.env.CHROME, '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(p => p && fs.existsSync(p));
const FONT = path.join(KOK, 'node_modules/@fontsource');
function fontCss() {
  if (!fs.existsSync(FONT)) return null;
  let css = '';
  for (const [aile, klasor] of [['Baloo 2', 'baloo-2'], ['Nunito', 'nunito']]) for (const w of [600, 700, 800]) for (const alt of ['latin', 'latin-ext']) {
    const f = path.join(FONT, klasor, 'files', `${klasor}-${alt}-${w}-normal.woff2`);
    if (fs.existsSync(f)) css += `@font-face{font-family:'${aile}';font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(f).toString('base64')}) format('woff2')}\n`;
  }
  return css;
}
export async function tarayici() {
  if (!CHROME) throw new Error('Google Chrome bulunamadı. CHROME ortam değişkeniyle yolunu ver.');
  const b = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const css = fontCss();
  b.sayfa = async (gen = 390, yuk = 844, olcek = 2) => {
    const s = await b.newPage();
    await s.setViewport({ width: gen, height: yuk, deviceScaleFactor: olcek, isMobile: true, hasTouch: true });
    if (css) { await s.setRequestInterception(true); s.on('request', q => q.url().includes('fonts.googleapis.com') ? q.respond({ status: 200, contentType: 'text/css', body: css }) : q.url().includes('fonts.gstatic.com') ? q.abort() : q.continue()); }
    return s;
  };
  return b;
}
