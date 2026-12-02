// README ve sunum için ekran görüntüleri: node araclar/ekran-goruntusu.mjs → docs/*.png
import { sunucu, tarayici } from '../test/ortak.mjs';
const srv = sunucu(5310), b = await tarayici(), s = await b.sayfa();
const bekle = ms => new Promise(r => setTimeout(r, ms));
await s.goto('http://localhost:5310/'); await s.evaluate(() => localStorage.clear()); await s.reload(); await s.waitForFunction(() => !document.getElementById('acilis'), { timeout: 5000 }); await bekle(3500);
await s.screenshot({ path: 'docs/karsilama.png' });
await s.click('#kartGunluk'); await bekle(400); await s.click('#btnTahmin'); await bekle(1900);
await s.click('[data-is="rehber-ileri"]'); await s.click('[data-is="rehber-ileri"]'); await bekle(300);
await s.screenshot({ path: 'docs/rehber.png' });
await s.click('#rehberGec'); await s.evaluate(() => WF.senaryo('ortasi')); await bekle(500);
await s.screenshot({ path: 'docs/oyun.png' });
await s.evaluate(() => WF.senaryo('seri5')); await bekle(3300);
await s.screenshot({ path: 'docs/maraton.png' });
await b.close(); srv.close(); console.log('docs/ hazır');
