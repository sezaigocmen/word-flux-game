// Oyun kuralı: değerlendirme, Türkçe harfler, günün kelimesi.
export const HARFLER = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ';
export const buyut = s => s.toLocaleUpperCase('tr-TR');

// İki geçiş: önce doğru yerdekiler, sonra kalan harflerden "var"lar. Tekrarlanan harfler doğru sayılır.
export function degerlendir(tahmin, hedef) {
  const t = [...tahmin], h = [...hedef], r = Array(t.length).fill('yok'), kalan = {};
  h.forEach((x, i) => { if (t[i] === x) r[i] = 'dogru'; else kalan[x] = (kalan[x] || 0) + 1; });
  t.forEach((x, i) => { if (r[i] !== 'dogru' && kalan[x] > 0) { r[i] = 'var'; kalan[x]--; } });
  return r;
}

// Klavye: doğru > var > yok önceliğiyle birleşir.
const ONCELIK = { yok: 1, var: 2, dogru: 3 };
export function klavyeDurumu(satirlar) {
  const k = {};
  for (const { kelime, sonuc } of satirlar) [...kelime].forEach((x, i) => {
    if (!k[x] || ONCELIK[sonuc[i]] > ONCELIK[k[x]]) k[x] = sonuc[i];
  });
  return k;
}

export const tarihAnahtari = (t = new Date()) =>
  `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;

export function gunNo(t = new Date()) {
  return Math.round((Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - Date.UTC(2026, 11, 1)) / 864e5);
}

// Sabit tohumlu karıştırma: her gün herkes aynı kelimeyi görür, sıra alfabetik olmaz.
export function karistir(n, tohum) {
  let a = tohum >>> 0;
  const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), a | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const s = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; }
  return s;
}

export function gununKelimesi(liste, t = new Date()) {
  const sira = karistir(liste.length, 20261201), n = liste.length, g = gunNo(t);
  return liste[sira[((g % n) + n) % n]];
}

export const BASLIK = ['Efsane!', 'Muhteşem!', 'Harika!', 'Çok iyi!', 'Güzel!', 'Son anda!'];
