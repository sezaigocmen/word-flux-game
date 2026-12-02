// Word Flux · ekranlar ve oyun akışı
import { CEVAPLAR, TAHMINLER } from './kelimeler.js';
import { degerlendir, klavyeDurumu, buyut, HARFLER, tarihAnahtari, gununKelimesi, karistir, BASLIK } from './kural.js';
import { yukle, kaydet, gunlukBitti, guncelSeri } from './kayit.js';
import { SES, sesAyarla, sesAc, muzikAyarla, muzikBaslat, muzikDurdur } from './ses.js';

const $ = s => document.querySelector(s);
// Masaüstünde ekran ölçeklenir. getBoundingClientRect ölçekli değer verir, konum hesapları bununla bölünür.
const olcek = () => { const u = $('#uygulama'); return u.getBoundingClientRect().width / u.offsetWidth || 1; };
function sigdir() {
  const u = $('#uygulama'), c = $('#cihaz');
  if (innerWidth <= 760) { u.style.transform = ''; c.style.width = c.style.height = ''; return; }
  const p = 10, m = 28, k = Math.min((innerWidth - 2 * (m + p)) / 390, (innerHeight - 2 * (m + p)) / 844);
  u.style.transform = `scale(${k})`; c.style.width = (390 * k + 2 * p) + 'px'; c.style.height = (844 * k + 2 * p) + 'px';
}
addEventListener('resize', () => { sigdir(); if (rehber) rehberAdim(rehber.adim); });
sigdir();
const k = yukle();
const HAK = 6, UZ = 5;
const IKON = {
  dogru: '<svg class="isaret" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2l2.2 2.2 4.8-5" stroke="#fff"/></svg>',
  var: '<svg class="isaret" viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 4h8M7.5 1.8L9.7 4 7.5 6.2M10.5 8h-8M4.5 5.8L2.3 8l2.2 2.2" stroke="#1A1442" stroke-width="1.6"/></svg>',
  kapat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  geri: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  sil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 5H9l-6 7 6 7h12z"/><path d="M17 9l-5 6M12 9l5 6"/></svg>',
  ampul: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z"/></svg>',
  uyari: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.1"/></svg>',
  kupa: '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>',
  bulut: '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true" style="stroke:#B9B3DC"><path d="M17 14a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.6 1.5A3.5 3.5 0 0 0 7 14z"/><path d="M8 18l-1 2M12 18l-1 2M16 18l-1 2"/></svg>',
};
const alev = (a, b, s) => `<svg viewBox="0 0 24 24" style="width:${s}px;height:${s}px;stroke:none" aria-hidden="true"><path d="M12 2c1 3.5 5 5.5 5 11a5 5 0 0 1-10 0c0-2.5 1.2-4 2.5-5.2.2 1.6.9 2.7 2 3.2-.6-3.2-.3-6.2.5-9z" fill="${a}"/><path d="M12 12.5c.6 1.6 2.4 2.4 2.4 4.6a2.4 2.4 0 0 1-4.8 0c0-1.4.9-2.4 1.6-3 .1.7.4 1.1.8 1.3z" fill="${b}"/></svg>`;
const ADI = { dogru: 'doğru yerde', var: 'kelimede var, yeri yanlış', yok: 'kelimede yok' };

let mod = 'gunluk';  // gunluk | maraton
let oyun = null;     // { kelime, kategori, satirlar, yazilan, bitti, kazandi, ipucu }
let kilit = false;   // değerlendirme animasyonu sürerken giriş kapalı
let rehber = null;   // ilk oyun rehberi: { adim }

/* ---------- Ekran geçişleri ---------- */
function ekran(ad) {
  for (const id of ['karsilama', 'oyun', 'istatistik', 'ayarlar']) $('#' + id).hidden = id !== ad;
  if (ad === 'oyun') muzikDurdur(); else muzikBaslat();
  if (ad === 'karsilama') { karsilamaCiz(); akisBaslat(); } else clearInterval(akisZaman);
}
function pencereKapat() { $('#perde').hidden = true; $('#pencere').hidden = true; $('#pencere').className = ''; }
function pencereAc(html, alttan = false) {
  const p = $('#pencere');
  $('#bildirim').classList.remove('goster');
  p.innerHTML = html; p.className = alttan ? 'alttan' : ''; p.hidden = false; $('#perde').hidden = false;
  p.setAttribute('role', 'dialog'); p.querySelector('button')?.focus();
}

/* ---------- Oyunu kur ---------- */
const bugun = () => tarihAnahtari();
function gunlukHazirla() {
  if (!k.gunluk || k.gunluk.tarih !== bugun()) {
    const [kelime, kategori] = gununKelimesi(CEVAPLAR);
    k.gunluk = { tarih: bugun(), kelime, kategori, satirlar: [], bitti: false, kazandi: false, ipucu: null };
    kaydet(k);
  }
  return k.gunluk;
}
function maratonHazirla(yeni = false) {
  const m = k.maraton;
  if (yeni || !m.oyun || m.oyun.bitti) {
    const gunun = gununKelimesi(CEVAPLAR)[0];
    if (!m.torba?.length || m.torbaN !== CEVAPLAR.length) { m.torbaN = CEVAPLAR.length; m.torba = null; }
    if (!m.torba?.length) m.torba = karistir(CEVAPLAR.length, Date.now() % 4294967296).filter(i => CEVAPLAR[i][0] !== gunun);
    let c = CEVAPLAR[m.torba.pop()];
    if (c[0] === gunun) c = CEVAPLAR[m.torba.pop() ?? 0];
    m.oyun = { kelime: c[0], kategori: c[1], satirlar: [], bitti: false, kazandi: false, ipucu: null };
    kaydet(k);
  }
  return m.oyun;
}
function oyunAc(m, yeni = false) {
  if (m === 'gunluk' && !k.ilkOyunBitti) return ilkOyunBaslat();
  mod = m; pencereKapat();
  oyun = m === 'gunluk' ? gunlukHazirla() : maratonHazirla(yeni);
  oyun.yazilan = '';
  ekran('oyun'); tahtaKur(); ciz();
  if (oyun.bitti) setTimeout(sonucGoster, 200);
}

/* ---------- Tahta ve klavye ---------- */
function tahtaKur() {
  const t = $('#tahta'); t.innerHTML = '';
  for (let r = 0; r < HAK; r++) {
    const s = document.createElement('div'); s.className = 'satir'; s.setAttribute('role', 'row');
    for (let i = 0; i < UZ; i++) { const c = document.createElement('div'); c.className = 'kare'; c.setAttribute('role', 'gridcell'); s.append(c); }
    t.append(s);
  }
}
const SATIRLAR = [['E','R','T','Y','U','I','O','P','Ğ','Ü'], ['A','S','D','F','G','H','J','K','L','Ş','İ'], ['Z','C','V','B','N','M','Ö','Ç']];
function klavyeKur() {
  const kl = $('#klavye'); kl.innerHTML = '';
  SATIRLAR.forEach((satir, i) => {
    const d = document.createElement('div'); d.className = 'k-satir' + (i === 2 ? ' uc' : '');
    for (const h of satir) {
      const b = document.createElement('button'); b.className = 'tus'; b.textContent = h; b.dataset.h = h; b.setAttribute('aria-label', h);
      b.addEventListener('click', () => harf(h)); d.append(b);
    }
    if (i === 2) {
      const s = document.createElement('button'); s.className = 'tus sil'; s.innerHTML = IKON.sil; s.setAttribute('aria-label', 'Harfi sil, basılı tutunca satırı temizle');
      let zaman = null, uzun = false;
      s.addEventListener('pointerdown', () => { uzun = false; zaman = setTimeout(() => { uzun = true; temizle(); }, 450); });
      s.addEventListener('pointerup', () => clearTimeout(zaman));
      s.addEventListener('pointerleave', () => clearTimeout(zaman));
      s.addEventListener('click', () => { if (!uzun) sil(); uzun = false; });
      d.append(s);
    }
    kl.append(d);
  });
}

function ciz(yeniSatir = -1) {
  const satirEl = $('#tahta').children;
  for (let r = 0; r < HAK; r++) {
    const kayit = oyun.satirlar[r], aktif = r === oyun.satirlar.length && !oyun.bitti;
    const kelime = kayit ? kayit.kelime : aktif ? oyun.yazilan : '';
    [...satirEl[r].children].forEach((c, i) => {
      const h = [...kelime][i] || '';
      const durum = kayit?.sonuc[i];
      const hayalet = aktif && !h && oyun.ipucu && oyun.ipucu.i === i;
      c.className = 'kare' + (durum ? ' ' + durum : h ? ' dolu' : '') + (hayalet ? ' hayalet' : '') + (r === yeniSatir ? ' yeni' : '');
      c.style.setProperty('--g', (i * 0.25) + 's');
      c.innerHTML = (hayalet ? oyun.ipucu.h : h) + (durum === 'dogru' ? IKON.dogru : durum === 'var' ? IKON.var : '');
      c.setAttribute('aria-label', h ? `${h}${durum ? ', ' + ADI[durum] : ''}` : hayalet ? `İpucu: ${oyun.ipucu.h}` : 'boş');
    });
  }
  const kd = klavyeDurumu(oyun.satirlar);
  document.querySelectorAll('.tus[data-h]').forEach(b => {
    const d = kd[b.dataset.h]; b.className = 'tus' + (d ? ' ' + d : '');
    b.setAttribute('aria-label', b.dataset.h + (d ? ', ' + ADI[d] : ''));
  });
  const n = [...oyun.yazilan].length, btn = $('#btnTahmin');
  btn.disabled = oyun.bitti || n < UZ;
  btn.textContent = oyun.bitti ? 'Sonucu gör' : n < UZ ? `Tahmin et · ${n}/${UZ}` : 'Tahmin et';
  if (oyun.bitti) btn.disabled = false;
  $('#kategori').textContent = oyun.kategori;
  if (mod === 'ilk') {
    $('#modAd').textContent = 'İlk oyun';
    $('#modAlt').textContent = 'Alıştırma, istatistiğe sayılmaz';
  } else if (mod === 'gunluk') {
    $('#modAd').textContent = 'Günlük kelime';
    $('#modAlt').textContent = `${new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} · ${HAK - oyun.satirlar.length} hak`;
  } else {
    $('#modAd').textContent = 'Maraton';
    $('#modAlt').textContent = `Üst üste ${k.maraton.ustuste} · Rekor ${k.maraton.rekor}`;
  }
  $('#btnIpucu').disabled = oyun.bitti || !!oyun.ipucu || mod === 'ilk';
}

/* ---------- Giriş ---------- */
const girisAcik = (gonderim = false) => !$('#oyun').hidden && $('#pencere').hidden && !oyun.bitti && !kilit && (!rehber || (gonderim && rehber.adim === 0));
function harf(h) {
  if (!girisAcik() || [...oyun.yazilan].length >= UZ) return;
  oyun.yazilan += h; ciz(); SES.harf();
  $('#tahta').children[oyun.satirlar.length].children[[...oyun.yazilan].length - 1].classList.add('bas');
}
function sil() { if (!girisAcik()) return; oyun.yazilan = [...oyun.yazilan].slice(0, -1).join(''); ciz(); SES.sil(); }
function temizle() { if (!girisAcik()) return; oyun.yazilan = ''; ciz(); titre(20); SES.sil(); }
function salla(baslik, alt) {
  const s = $('#tahta').children[oyun.satirlar.length];
  s.classList.remove('salla'); void s.offsetWidth; s.classList.add('salla');
  if (baslik.includes('sözlükte')) [...s.children].forEach(c => c.classList.add('hatali'));
  bildirim(baslik, alt); titre([30, 40, 30]); SES.gecersiz();
}

function gonder() {
  if (oyun.bitti) return sonucGoster();
  if (!girisAcik(true)) return;
  const w = oyun.yazilan;
  if ([...w].length < UZ) return salla(`${UZ} harf gerekli`, 'Satırı tamamla, sonra gönder');
  if (!TAHMINLER.has(w)) return salla(`${w} sözlükte yok`, 'Tahmin hakkın gitmedi');
  const sonuc = degerlendir(w, oyun.kelime);
  oyun.satirlar.push({ kelime: w, sonuc });
  oyun.yazilan = '';
  const kazandi = w === oyun.kelime, bitti = kazandi || oyun.satirlar.length === HAK;
  if (bitti) bitir(kazandi);
  kaydet(k);
  kilit = true; ciz(oyun.satirlar.length - 1);
  sonuc.forEach((d, i) => SES.kare(d, i * 0.25 + 0.22));
  const sure = UZ * 250 + 350;
  setTimeout(() => {
    if (rehber) { kilit = false; return rehberAdim(1); }
    if (!bitti) { kilit = false; return; }
    if (kazandi) [...$('#tahta').children[oyun.satirlar.length - 1].children].forEach((c, i) => { c.classList.remove('yeni'); c.style.setProperty('--g', i * .08 + 's'); c.classList.add('zipla'); });
    setTimeout(() => { kilit = false; sonucGoster(); }, kazandi ? 700 : 150);
  }, sure);
}

function bitir(kazandi) {
  oyun.bitti = true; oyun.kazandi = kazandi;
  if (mod === 'ilk') { k.ilkOyunBitti = true; return; }
  if (mod === 'gunluk') gunlukBitti(k, kazandi, oyun.satirlar.length, !!oyun.ipucu, oyun.tarih || bugun());
  else {
    const m = k.maraton;
    if (kazandi) { m.ustuste++; m.toplam++; m.yeniRekor = m.ustuste > m.rekor; m.rekor = Math.max(m.rekor, m.ustuste); }
    else { m.sonSeri = m.ustuste; m.ustuste = 0; m.yeniRekor = false; }
  }
}

/* ---------- İpucu ---------- */
function ipucuAc() {
  if (oyun.bitti || oyun.ipucu) return;
  SES.dugme();
  pencereAc(`<div class="tutamak" aria-hidden="true"></div>
    <div class="sheet-bas"><div class="sheet-ikon">${IKON.ampul}</div><div><p style="font:700 22px/1.1 var(--baslik)">Bir harfi aç</p><p style="font-size:13px;font-weight:800;color:#6B5FB0">Bu oyunda 1 ipucu hakkın var</p></div></div>
    <p class="sheet-metin">Henüz bulmadığın bir harf doğru yeriyle tahtada görünür. Sonucu paylaştığında ipucu kullandığın ampul işaretiyle görünür.</p>
    <div class="p-butonlar"><button class="ana-btn ikincil" data-is="vazgec">Vazgeç</button><button class="ana-btn" data-is="ipucu">Harfi aç</button></div>`, true);
}
function ipucuKullan() {
  const bilinen = new Set();
  oyun.satirlar.forEach(s => s.sonuc.forEach((d, i) => d === 'dogru' && bilinen.add(i)));
  const adaylar = [...Array(UZ).keys()].filter(i => !bilinen.has(i));
  const i = adaylar[Math.floor(Math.random() * adaylar.length)] ?? 0;
  oyun.ipucu = { i, h: [...oyun.kelime][i] };
  kaydet(k); pencereKapat(); ciz(); SES.ipucu();
  bildirim(`${i + 1}. harf ${oyun.ipucu.h}`, 'Tahtada kesikli karede görünüyor', false);
}

/* ---------- Sonuç ---------- */
const izgara = satirlar => `<div class="mini-izgara" aria-hidden="true">${satirlar.map(s => `<div>${s.sonuc.map(d => `<span class="${d}"></span>`).join('')}</div>`).join('')}</div>`;
const ist = hucre => `<div class="p-ist">${hucre.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>`;
const kareler = (w, acik) => `<div class="p-kareler${acik ? ' acik' : ''}" aria-label="Kelime ${w}">${[...w].map(h => `<span>${h}</span>`).join('')}</div>`;
const kapat = renk => `<button class="p-kapat" data-is="kapat" aria-label="Kapat" style="color:${renk}">${IKON.kapat}</button>`;
const KONFETI = [[22,24,12,'#FFC94D',20],[64,92,9,'#fff',-15],[108,18,8,'#B26BFF',35],[250,22,11,'#fff',-25],[292,84,10,'#FFC94D',12],[318,30,8,'#2DD4BF',40],[40,120,7,'#fff',10],[276,124,7,'#B26BFF',-30],[196,14,7,'#FFC94D',15]];
const KIVILCIM = [[24,30,10,'50%','#FFC94D'],[58,104,7,'50%','#FF6A2B'],[96,22,12,'3px','#fff'],[36,72,6,'50%','#fff'],[262,26,9,'50%','#FF6A2B'],[300,92,12,'3px','#FFC94D'],[326,40,7,'50%','#fff'],[240,118,6,'50%','#FFC94D'],[130,124,8,'3px','#fff'],[206,16,6,'50%','#FF6A2B']];
const sus = (liste, yukari = false) => `<div class="konfeti${yukari ? ' yukari' : ''}" aria-hidden="true">${liste.map(([x, y, s, c, r], i) => c.startsWith('#') ? `<i style="--x:${x}px;--y:${y}px;--s:${s}px;--c:${c};--r:${r}deg;--d:${(i * .27).toFixed(2)}s"></i>` : `<i style="--x:${x}px;--y:${y}px;--s:${s}px;--b:${c};--c:${r};--r:0deg;--d:${(i * .19).toFixed(2)}s"></i>`).join('')}</div>`;

function sayac() {
  const s = new Date(), y = new Date(s); y.setHours(24, 0, 0, 0);
  const dk = Math.max(0, Math.round((y - s) / 6e4));
  return `${Math.floor(dk / 60)} sa ${dk % 60} dk`;
}

function sonucGoster() {
  const n = oyun.satirlar.length, w = oyun.kelime, s = k.ist, m = k.maraton;
  const yakin = () => oyun.satirlar.reduce((a, b) => (b.sonuc.filter(x => x === 'dogru').length > a.sonuc.filter(x => x === 'dogru').length ? b : a)).kelime;
  const basari = s.oynanan ? Math.round(100 * s.kazanilan / s.oynanan) : 0;
  let h;
  if (mod === 'ilk') h = oyun.kazandi ? `
    <div class="p-bas gunluk">${kapat('#1A1442')}${sus(KONFETI)}${IKON.kupa}<p class="buyuk">İlk kelimen!</p><p class="kucuk">${n}. tahminde buldun</p></div>
    <div class="p-govde">${kareler(w)}<p class="sheet-metin" style="text-align:center">Kurallar bu kadar. Şimdi herkesin aynı kelimeyi aradığı günlük oyuna geç.</p>
      <button class="ana-btn" data-is="gunluk">Günlük oyna</button></div>` : `
    <div class="p-bas kayip">${kapat('#E4E0F5')}${IKON.bulut}<p class="buyuk" style="font-size:28px;font-weight:700">Kelime buydu</p><p class="kucuk" style="color:#B9B3DC">Alıştırmaydı, istatistiğine sayılmadı</p></div>
    <div class="p-govde">${kareler(w, true)}<p class="sheet-metin" style="text-align:center">Renkleri artık biliyorsun. Günlük kelimede şansını dene.</p>
      <button class="ana-btn" data-is="gunluk">Günlük oyna</button></div>`;
  else if (mod === 'gunluk' && oyun.kazandi) h = `
    <div class="p-bas gunluk">${kapat('#1A1442')}${sus(KONFETI)}${IKON.kupa}<p class="buyuk">${BASLIK[n - 1]}</p><p class="kucuk">${n}. tahminde buldun</p></div>
    <div class="p-govde">${kareler(w)}
      <div class="p-sira"><p class="p-not">${oyun.kategori} · Günün kelimesi</p><div style="display:flex;gap:6px;align-items:center">${izgara(oyun.satirlar)}${oyun.ipucu ? `<span style="color:#B7791F">${IKON.ampul}</span>` : ''}</div></div>
      ${ist([[s.oynanan, 'Oynanan'], ['%' + basari, 'Başarı'], [s.seri, 'Seri']])}
      <div class="p-butonlar"><button class="ana-btn ikincil" data-is="maraton">Maratona geç</button><button class="ana-btn" data-is="paylas">Sonucu paylaş</button></div>
      <p class="p-not">Yeni kelime ${sayac()} sonra</p></div>`;
  else if (mod === 'gunluk') h = `
    <div class="p-bas kayip">${kapat('#E4E0F5')}${IKON.bulut}<p class="buyuk" style="font-size:28px;font-weight:700">Bu sefer olmadı</p><p class="kucuk" style="color:#B9B3DC">6 tahmin hakkın doldu</p></div>
    <div class="p-govde"><p class="p-not" style="font-weight:800">Kelime buydu</p>${kareler(w, true)}
      <p class="p-not">${oyun.kategori} · En yakın tahminin ${yakin()} oldu</p>
      ${ist([[s.oynanan, 'Oynanan'], ['%' + basari, 'Başarı'], [s.enIyi, 'En iyi seri']])}
      <div class="p-butonlar"><button class="ana-btn ikincil" data-is="paylas">Paylaş</button><button class="ana-btn" data-is="maraton">Maratona geç</button></div>
      <p class="p-not">Yarın yeni bir kelime · ${sayac()}</p></div>`;
  else if (oyun.kazandi) {
    const hedef = Math.max(m.rekor, m.ustuste), kalan = hedef - m.ustuste, tas = m.ustuste % 5 === 0;
    h = `
    <div class="p-bas maraton">${kapat('#062A26')}${sus(KIVILCIM, true)}<div style="position:relative;display:flex;align-items:center;gap:6px"><span class="${tas ? 'nabiz' : ''}">${alev('#FF6A2B', '#FFC94D', 46 + Math.min(4, Math.floor(m.ustuste / 5)) * 6)}</span><span class="sayi">${m.ustuste}</span></div>
      <p class="buyuk" style="font-size:24px;margin-top:2px">${m.yeniRekor ? 'Yeni rekor!' : tas ? 'Alev büyüdü!' : 'üst üste!'}</p></div>
    <div class="p-govde">${kareler(w)}<p class="p-not">${oyun.kategori} · ${n}. tahminde buldun</p>
      <div class="cubuk"><div><span>${m.yeniRekor ? 'Rekorunu geçtin' : `Rekora ${kalan} kelime kaldı`}</span><span>${m.ustuste} / ${hedef}</span></div><div class="yol"><div class="dolu" style="width:${hedef ? 100 * m.ustuste / hedef : 100}%"></div></div></div>
      ${ist([[m.ustuste, 'Üst üste'], [m.rekor, 'Rekor'], [m.toplam, 'Toplam kelime']])}
      <div class="p-butonlar"><button class="ana-btn ikincil" data-is="paylas">Paylaş</button><button class="ana-btn" data-is="sirada">Sıradaki kelime</button></div></div>`;
  } else h = `
    <div class="p-bas sondu">${kapat('#E4E0F5')}<div style="display:flex;align-items:center;gap:6px">${alev('#6B7A8F', '#8E9BB0', 44)}<span class="sayi" style="font-size:44px;color:#B8C2D3">${m.sonSeri || 0}</span></div>
      <p class="buyuk" style="font-size:26px;font-weight:700">Maraton bitti</p><p class="kucuk" style="color:#B8C2D3">Bu kelimede 6 hakkın doldu</p></div>
    <div class="p-govde"><p class="p-not" style="font-weight:800">Kelime buydu</p>${kareler(w, true)}
      <p class="p-not">${oyun.kategori} · En yakın tahminin ${yakin()} oldu</p>
      ${ist([[m.sonSeri || 0, 'Bu maraton'], [m.rekor, 'Rekor'], [m.toplam, 'Toplam kelime']])}
      <div class="p-butonlar"><button class="ana-btn ikincil" data-is="paylas">Paylaş</button><button class="ana-btn" data-is="sirada">Yeni maraton</button></div></div>`;
  pencereAc(h);
  if (!oyun.kazandi) { SES.kaybetme(); titre([180]); }
  else if (mod !== 'maraton') { SES.kazanma(); titre([40, 60, 40]); }
  else if (m.yeniRekor) { SES.rekor(); titre([200, 80, 200]); }
  else { SES.seri(m.ustuste); titre(m.ustuste % 5 === 0 ? [120, 60, 40] : [40, 60, 40]); }
}

async function paylas() {
  const sat = oyun.satirlar.map(s => s.sonuc.map(d => d === 'dogru' ? '🟩' : d === 'var' ? '🟨' : '⬜').join('')).join('\n');
  const ust = mod === 'gunluk'
    ? `Word Flux · ${new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} · ${oyun.kazandi ? oyun.satirlar.length : 'X'}/6`
    : `Word Flux Maraton · üst üste ${oyun.kazandi ? k.maraton.ustuste : k.maraton.sonSeri || 0}`;
  const metin = `${ust}${oyun.ipucu ? ' 💡' : ''}\n${sat}\n${location.origin}${location.pathname}`;
  try { if (navigator.share) { await navigator.share({ text: metin }); return; } } catch { return; }
  try { await navigator.clipboard.writeText(metin); bildirim('Sonuç kopyalandı', 'İstediğin yere yapıştırabilirsin', false); } catch { bildirim('Kopyalanamadı', 'Tarayıcı izin vermedi'); }
}

/* ---------- Karşılama ve istatistik ---------- */
function karsilamaCiz() {
  const g = k.gunluk && k.gunluk.tarih === bugun() ? k.gunluk : null, cozuldu = g?.bitti;
  const tarih = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }).toLocaleUpperCase('tr-TR');
  const kg = $('#kartGunluk'), km = $('#kartMaraton');
  kg.classList.toggle('cozuldu', !!cozuldu); km.classList.toggle('one', !!cozuldu);
  kg.innerHTML = cozuldu
    ? `${izgara(g.satirlar)}<span class="k-ic"><span class="k-ust" style="color:#FFB27A">${g.kazandi ? `BUGÜNÜ ÇÖZDÜN · ${g.satirlar.length}/6` : 'BUGÜN OLMADI'}</span><span class="k-ad">Sonucu gör</span><span class="k-alt" style="color:var(--soluk)">Yeni kelime ${sayac()} sonra</span></span>`
    : `<span class="k-ic"><span class="k-ust"><span>${tarih} · GÜNÜN KELİMESİ</span>${guncelSeri(k, bugun()) ? `<span class=\"seri-cip\">Seri ${guncelSeri(k, bugun())}</span>` : ''}</span><span class="k-ad">Günlük oyna</span><span class="k-alt">Herkes bugün aynı kelimeyi arıyor. 6 hakkın var.</span></span>`;
  km.innerHTML = `<span class="alev-kutu">${alev('#FF6A2B', '#FFC94D', 30)}</span><span class="k-ic"><span class="k-ad">Maraton oyna</span><span class="k-alt" style="opacity:.85">${k.maraton.rekor ? `Üst üste kaç kelime bulabilirsin? Rekorun ${k.maraton.rekor}.` : 'Üst üste kaç kelime bulabilirsin?'}</span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>`;
}

function istatistikCiz() {
  const s = k.ist, m = k.maraton, basari = s.oynanan ? Math.round(100 * s.kazanilan / s.oynanan) : 0;
  const enCok = Math.max(1, ...s.dagilim);
  const bugunN = k.gunluk?.tarih === bugun() && k.gunluk.kazandi ? k.gunluk.satirlar.length : 0;
  $('#istatistik').innerHTML = `<header class="ust"><button class="yuvarlak" data-is="geri" aria-label="Geri dön">${IKON.geri}</button><h1>İstatistik</h1></header>
    <div class="dort"><div><b>${s.oynanan}</b><span>Oynanan</span></div><div><b>%${basari}</b><span>Başarı</span></div><div><b>${guncelSeri(k, bugun())}</b><span>Seri</span></div><div><b>${s.enIyi}</b><span>En iyi</span></div></div>
    <section class="blok"><h2>Kaçıncı tahminde buldun</h2>${s.dagilim.map((v, i) => `<div class="bar"><span>${i + 1}</span><div><i class="${bugunN === i + 1 ? 'bugun' : ''}" style="width:${Math.max(8, 100 * v / enCok)}%">${v}</i></div></div>`).join('')}</section>
    <section class="blok" style="display:flex;align-items:center;gap:14px"><span class="sheet-ikon" style="background:rgba(255,201,77,.16)">${IKON.ampul}</span><p style="font-size:15px;font-weight:700">${s.oynanan ? `${s.oynanan} oyunun ${s.ipuclu}'${s.ipuclu === 1 ? 'inde' : 'ünde'} ipucu kullandın.` : 'Henüz günlük oyun oynamadın.'}</p></section>
    <section class="blok maraton-blok"><div style="flex:1"><h2 style="margin:0">${alev('#FF6A2B', '#FFC94D', 20)}Maraton</h2><p style="font-size:13px;font-weight:700;color:var(--soluk)">Üst üste bulunan kelimeler</p></div><div style="text-align:center"><b style="font:800 26px/1.1 var(--baslik)">${m.rekor}</b><p style="font-size:12px;font-weight:800;color:var(--soluk)">Rekor</p></div><div style="text-align:center"><b style="font:800 26px/1.1 var(--baslik)">${m.toplam}</b><p style="font-size:12px;font-weight:800;color:var(--soluk)">Toplam</p></div></section>
    <p class="not">Üstteki sayılar günlük oyunlarındır. Maraton günlük serini etkilemez.</p>`;
  ekran('istatistik');
}

/* ---------- İlk oyun rehberi ---------- */
const ADIMLAR = [
  null,
  ['1 / 4', 'Kareler sana ipucu verir', 'Her tahminden sonra harfler renk ve işaretle cevap verir. Üç durum var, tek tek bakalım.', 'İleri', -1],
  ['2 / 4', 'Yeşil ve onay işareti', 'K doğru yerde. Bu harf kelimede tam burada duruyor.', 'İleri', 0],
  ['3 / 4', 'Sarı ve ok', 'E kelimede var ama başka bir yerde. Yerini değiştirip yeniden dene.', 'İleri', 3],
  ['4 / 4', 'Soluk mor', 'L kelimede yok. Klavyede de soluk görünür, bir daha kullanmana gerek kalmaz.', 'Şimdi sen dene', 2],
];
function ilkOyunBaslat() {
  pencereKapat(); mod = 'ilk';
  oyun = { kelime: 'KAHVE', kategori: 'Sofrada bir yiyecek ya da içecek', satirlar: [], yazilan: 'KALEM', bitti: false, kazandi: false, ipucu: null };
  ekran('oyun'); tahtaKur(); ciz(); rehberAdim(0);
}
function rehberAdim(n) {
  rehber = { adim: n };
  if (n > 4) return rehberBitir(false);
  const app = $('#uygulama').getBoundingClientRect(), satir = $('#tahta').children[0], btn = $('#btnTahmin'), k_ = olcek();
  $('#perde').hidden = false; $('#perde').classList.add('rehber');
  satir.classList.add('ustte'); btn.classList.toggle('ustte', n === 0);
  let kutu = $('#rehberKutu');
  if (!kutu) { kutu = document.createElement('div'); kutu.id = 'rehberKutu'; kutu.setAttribute('role', 'dialog'); $('#uygulama').append(kutu); }
  let gec = $('#rehberGec');
  if (!gec) { gec = document.createElement('button'); gec.id = 'rehberGec'; gec.dataset.is = 'rehber-gec'; gec.textContent = 'Geç'; $('#uygulama').append(gec); }
  const kareler = [...satir.children];
  kareler.forEach(c => c.classList.remove('odak', 'soluk'));
  if (n === 0) {
    kutu.innerHTML = `<p class="r-adim">İLK OYUN</p><p class="r-baslik">İlk tahminin hazır</p><p class="r-metin">Tahmin et düğmesine dokun ve karelerin ne anlattığını gör.</p><i class="r-ok asagi"></i>`;
    kutu.style.top = 'auto'; kutu.style.bottom = ((app.bottom - btn.getBoundingClientRect().top) / k_ + 14) + 'px';
    kutu.querySelector('.r-ok').style.left = 'calc(50% - 8px)';
  } else {
    const [adim, baslik, metin, dugme, odak] = ADIMLAR[n];
    if (odak >= 0) kareler.forEach((c, i) => c.classList.add(i === odak ? 'odak' : 'soluk'));
    kutu.innerHTML = `<i class="r-ok"></i><p class="r-adim">${adim}</p><p class="r-baslik">${baslik}</p><p class="r-metin">${metin}</p>
      <div class="r-alt"><div class="r-nokta" aria-hidden="true">${[1, 2, 3, 4].map(i => `<span class="${i === n ? 'on' : ''}"></span>`).join('')}</div><button class="ana-btn" data-is="rehber-ileri">${dugme}</button></div>`;
    kutu.style.bottom = 'auto'; kutu.style.top = ((satir.getBoundingClientRect().bottom - app.top) / k_ + 18) + 'px';
    const hedef = odak >= 0 ? kareler[odak].getBoundingClientRect() : satir.getBoundingClientRect();
    kutu.querySelector('.r-ok').style.left = ((hedef.left + hedef.width / 2 - kutu.getBoundingClientRect().left) / k_ - 8) + 'px';
    kutu.querySelector('button').focus();
  }
}
function rehberBitir(gecildi) {
  const n = rehber?.adim ?? 0; rehber = null;
  $('#rehberKutu')?.remove(); $('#rehberGec')?.remove();
  $('#perde').hidden = true; $('#perde').classList.remove('rehber');
  document.querySelectorAll('.ustte').forEach(e => e.classList.remove('ustte'));
  document.querySelectorAll('.odak, .soluk').forEach(e => e.classList.remove('odak', 'soluk'));
  if (gecildi && n === 0) { k.ilkOyunBitti = true; kaydet(k); return oyunAc('gunluk'); }
  ciz();
}

/* ---------- Ayarlar ---------- */
function ayarUygula() {
  const a = k.ayar, az = a.azHareket ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('#uygulama').classList.toggle('kontrast', !!a.kontrast);
  $('#uygulama').classList.toggle('az-hareket', az);
  sesAyarla(a.efekt, a.efektKapali);
  muzikAyarla(a.muzik, a.muzikKapali);
  if (a.muzikKapali || !a.muzik) muzikDurdur(); else if ($('#oyun').hidden) muzikBaslat();
  if (!$('#karsilama').hidden) akisBaslat();
}
const anahtar = (id, ad, aciklama, acik) => `<div class="ayar-satir"><div><p class="a-ad">${ad}</p><p class="a-alt">${aciklama}</p></div><button role="switch" class="anahtar" aria-checked="${acik}" aria-label="${ad}" data-ayar="${id}"><span></span></button></div>`;
const surgu = (id, ad, aciklama, deger, kapali) => `<div class="ayar-satir dikey"><div class="a-ust"><label class="a-ad" for="s-${id}">${ad}</label><span class="a-deger">%${kapali ? 0 : deger}</span></div><p class="a-alt">${aciklama}</p>
  <div class="a-surgu"><button class="yuvarlak${kapali ? ' kapali' : ''}" data-sessiz="${id}" aria-label="${ad} ${kapali ? 'sesini aç' : 'sessize al'}" aria-pressed="${kapali}">${kapali ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4zM22 9l-6 6M16 9l6 6"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>'}</button><input id="s-${id}" type="range" min="0" max="100" value="${deger}" data-surgu="${id}"></div></div>`;
function ayarlarCiz() {
  const a = k.ayar, az = a.azHareket ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('#ayarlar').innerHTML = `<header class="ust"><button class="yuvarlak" data-is="geri" aria-label="Geri dön">${IKON.geri}</button><h1>Ayarlar</h1></header>
    <section class="blok ince">${surgu('muzik', 'Müzik', 'Ana ekranda çalan hafif müzik.', a.muzik, a.muzikKapali)}${surgu('efekt', 'Efektler', 'Doğru harf, kazanma ve kaybetme sesleri.', a.efekt, a.efektKapali)}</section>
    <section class="blok ince">${anahtar('titresim', 'Titreşim', 'Tahmin, kazanma ve kaybetmede kısa titreşim.', a.titresim)}${anahtar('azHareket', 'Hareketleri azalt', 'Kare çevirme, sallanma ve konfeti kapanır. Telefonun ayarı açıksa kendiliğinden açılır.', az)}${anahtar('kontrast', 'Yüksek kontrast', 'Yeşil yerine turuncu, sarı yerine mavi. İşaretler aynı kalır.', a.kontrast)}</section>
    <section class="blok ince"><button class="tehlike" data-is="sifirla">İstatistiği sıfırla</button></section>
    <p class="not kucuk-not">Word Flux · Sürüm 1.1</p>`;
  ekran('ayarlar');
}
$('#ayarlar').addEventListener('click', e => {
  const sw = e.target.closest('[data-ayar]'), ss = e.target.closest('[data-sessiz]');
  if (sw) { const id = sw.dataset.ayar, a = k.ayar; a[id] = id === 'azHareket' ? !(a.azHareket ?? matchMedia('(prefers-reduced-motion: reduce)').matches) : !a[id]; sw.setAttribute('aria-checked', a[id]); }
  else if (ss) { const id = ss.dataset.sessiz + 'Kapali'; k.ayar[id] = !k.ayar[id]; ayarlarCiz(); }
  else return;
  kaydet(k); ayarUygula();
});
$('#ayarlar').addEventListener('input', e => {
  const id = e.target.dataset.surgu; if (!id) return;
  k.ayar[id] = +e.target.value; k.ayar[id + 'Kapali'] = false;
  e.target.closest('.ayar-satir').querySelector('.a-deger').textContent = '%' + e.target.value;
  kaydet(k); ayarUygula();
  if (id === 'efekt') { clearTimeout(window.__s); window.__s = setTimeout(SES.harf, 80); }
});
function sifirlaSor() {
  pencereAc(`<div class="tutamak" aria-hidden="true"></div><p style="font:700 22px/1.2 var(--baslik)">İstatistik sıfırlansın mı?</p>
    <p class="sheet-metin">Oynanan oyunlar, seri, tahmin dağılımı ve maraton rekoru silinir. Bu işlem geri alınamaz.</p>
    <div class="p-butonlar"><button class="ana-btn ikincil" data-is="vazgec">Vazgeç</button><button class="ana-btn tehlike-btn" data-is="sifirla-onay">Sıfırla</button></div>`, true);
}
function sifirla() {
  const v = { oynanan: 0, kazanilan: 0, seri: 0, enIyi: 0, dagilim: [0, 0, 0, 0, 0, 0], ipuclu: 0, sonKazanma: null };
  k.ist = v; k.maraton = { ustuste: 0, rekor: 0, toplam: 0, oyun: null }; k.gunluk = null;
  kaydet(k); pencereKapat(); bildirim('İstatistik sıfırlandı', 'Yeni bir başlangıç', false);
}

/* ---------- Karşılama: logodan yayılan harf kareleri ---------- */
// Kareler soluk silüetlerdir. Bir kısmı logodan 360° yayılıp kaybolur, bir kısmı üst, sol ya da sağ kenardan
// ekranın ortasındaki hayali yatay çizgiye doğru gelip solarak kaybolur.
const AKIS_RENK = ['#2DD4BF', '#A855F7', '#FF8A3D', '#FF4D8D', '#FFC94D'];
const AKIS_HARF = 'AEİKLMNRSŞTUÇĞÖÜ';
let akisZaman = null;
function akisKare() {
  const kap = $('#akis'), K = $('#karsilama'); if (!kap || K.hidden) return;
  if (kap.childElementCount > 16) return;
  const g = K.clientWidth, y = K.clientHeight, cizgi = y / 2, L = $('#logoKapak').getBoundingClientRect(), A = K.getBoundingClientRect();
  const k_ = olcek(), lx = (L.left - A.left + L.width / 2) / k_, ly = (L.top - A.top + L.height / 2) / k_;
  const s = 16 + Math.random() * 26, o = .12 + Math.random() * .16, r0 = Math.random() * 60 - 30, r1 = r0 + (Math.random() * 120 - 60);
  let x0, y0, x1, y1;
  if (Math.random() < .6) { // logodan dışarı
    const aci = Math.random() * Math.PI * 2, u = 150 + Math.random() * 160;
    x0 = lx + Math.cos(aci) * 30; y0 = ly + Math.sin(aci) * 20; x1 = lx + Math.cos(aci) * u; y1 = ly + Math.sin(aci) * u * .9;
  } else { // kenardan çizgiye
    const kenar = Math.floor(Math.random() * 3);
    if (kenar === 0) { x0 = Math.random() * g; y0 = -40; } else { x0 = kenar === 1 ? -40 : g + 10; y0 = Math.random() * cizgi * .8; }
    x1 = g * (.15 + Math.random() * .7); y1 = cizgi;
  }
  const el = document.createElement('i');
  el.style.setProperty('--s', s + 'px'); el.style.setProperty('--c', AKIS_RENK[Math.floor(Math.random() * 5)]);
  if (Math.random() < .55) el.textContent = AKIS_HARF[Math.floor(Math.random() * AKIS_HARF.length)];
  kap.append(el);
  const an = el.animate([
    { transform: `translate(${x0}px,${y0}px) rotate(${r0}deg) scale(.6)`, opacity: 0 },
    { opacity: o, offset: .2 },
    { opacity: o * .8, offset: .6 },
    { transform: `translate(${x1}px,${y1}px) rotate(${r1}deg) scale(1)`, opacity: 0 },
  ], { duration: 5000 + Math.random() * 4000, easing: 'cubic-bezier(.2,.6,.4,1)' });
  an.onfinish = () => el.remove();
}
function akisBaslat() {
  clearInterval(akisZaman);
  const az = $('#uygulama').classList.contains('az-hareket'), kap = $('#akis');
  if (az) { // hareketsiz: birkaç sabit silüet
    if (!kap.childElementCount) [[28, 40, 40, '#2DD4BF', -14, 'K'], [300, 70, 34, '#A855F7', 16, 'E'], [44, 236, 28, '#FF8A3D', 10, ''], [290, 250, 44, '#FF4D8D', -20, 'Ş']].forEach(([x, y, s, c, r, t]) => {
      const el = document.createElement('i'); el.className = 'durgun'; el.textContent = t;
      el.style.cssText = `--s:${s}px;--c:${c};--o:.22;transform:translate(${x}px,${y}px) rotate(${r}deg)`; kap.append(el); });
    return;
  }
  kap.querySelectorAll('.durgun').forEach(e => e.remove());
  for (let i = 0; i < 6; i++) setTimeout(akisKare, i * 260);
  akisZaman = setInterval(akisKare, 650);
}

/* ---------- Açılış ekranı ---------- */
// Büyük logo ve yükleme çubuğu. Yazı tipleri ve logo hazır olunca (en az 1,5 sn, en çok 3 sn) karşılamaya giriş animasyonuyla geçer.
async function acilis() {
  const el = $('#acilis'); if (!el) return;
  const bar = el.querySelector('.yukleme i'), pb = el.querySelector('.yukleme'), bas = performance.now();
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const az = $('#uygulama').classList.contains('az-hareket');
  let y = 0; const sayac = setInterval(() => { y = Math.min(92, y + (92 - y) * .16); bar.style.width = y + '%'; pb.setAttribute('aria-valuenow', Math.round(y)); }, 110);
  const logo = el.querySelector('img');
  const hazir = Promise.all([document.fonts ? document.fonts.ready : 0, logo.complete ? 0 : new Promise(r => { logo.onload = logo.onerror = r; })]);
  await Promise.race([hazir, bekle(3000)]);
  await bekle(Math.max(0, (az ? 600 : 1500) - (performance.now() - bas)));
  clearInterval(sayac); bar.style.width = '100%'; pb.setAttribute('aria-valuenow', 100);
  await bekle(az ? 0 : 260);
  $('#karsilama').classList.add('giris'); el.classList.add('cik');
  await bekle(az ? 0 : 460); el.remove();
  setTimeout(() => $('#karsilama').classList.remove('giris'), 1400);
}

/* ---------- Geri bildirim ---------- */
let bZaman;
function bildirim(b, a, uyari = true) {
  const el = $('#bildirim');
  el.innerHTML = `${uyari ? IKON.uyari : ''}<div><b>${b}</b><small>${a}</small></div>`;
  el.classList.add('goster'); clearTimeout(bZaman); bZaman = setTimeout(() => el.classList.remove('goster'), 2200);
}
function titre(desen) { if (k.ayar.titresim && navigator.vibrate) try { navigator.vibrate(desen); } catch {} }

/* ---------- Olaylar ---------- */
let geriHedef = 'karsilama';
$('#kartGunluk').addEventListener('click', () => { SES.harf(); oyunAc('gunluk'); });
$('#kartMaraton').addEventListener('click', () => { SES.harf(); oyunAc('maraton'); });
$('#btnGeri').addEventListener('click', () => ekran('karsilama'));
$('#btnIst').addEventListener('click', () => { geriHedef = 'karsilama'; istatistikCiz(); });
$('#btnNasil').addEventListener('click', () => ilkOyunBaslat());
$('#btnAyar').addEventListener('click', () => { geriHedef = 'karsilama'; ayarlarCiz(); });
$('#btnIst2').addEventListener('click', () => { geriHedef = 'oyun'; istatistikCiz(); });
$('#btnIpucu').addEventListener('click', ipucuAc);
$('#btnTahmin').addEventListener('click', gonder);
$('#perde').addEventListener('click', () => { if (rehber) return; const alttan = $('#pencere').classList.contains('alttan'); pencereKapat(); if (!alttan) ekran('karsilama'); });
document.addEventListener('click', e => {
  const is = e.target.closest('[data-is]')?.dataset.is;
  if (!is) return;
  if (['kapat', 'vazgec', 'rehber-ileri', 'rehber-gec', 'sifirla'].includes(is)) SES.dugme();
  if (is === 'kapat') { pencereKapat(); ekran('karsilama'); }
  if (is === 'vazgec') pencereKapat();
  if (is === 'ipucu') ipucuKullan();
  if (is === 'paylas') paylas();
  if (is === 'maraton') oyunAc('maraton');
  if (is === 'gunluk') oyunAc('gunluk');
  if (is === 'rehber-ileri') rehberAdim(rehber.adim + 1);
  if (is === 'rehber-gec') rehberBitir(true);
  if (is === 'sifirla') sifirlaSor();
  if (is === 'sifirla-onay') sifirla();
  if (is === 'sirada') oyunAc('maraton', true);
  if (is === 'geri') ekran(geriHedef);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#pencere').hidden && !rehber) { $('#perde').click(); return; }
  if ($('#oyun').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Enter') { e.preventDefault(); gonder(); }
  else if (e.key === 'Backspace') sil();
  else if (e.key.length === 1) { const h = buyut(e.key); if (HARFLER.includes(h)) harf(h); }
});

const ilkDokunus = () => { sesAc(); setTimeout(() => { if ($('#oyun').hidden) muzikBaslat(); }, 60); };
document.addEventListener('pointerdown', ilkDokunus, { once: true });
document.addEventListener('keydown', ilkDokunus, { once: true });
klavyeKur();
ayarUygula();
ekran('karsilama');
acilis();
setInterval(() => { if (!$('#karsilama').hidden) karsilamaCiz(); }, 30000);
// Test ve gösterim kancası: senaryolar gerçek akışı (gonder) kullanır.
function senaryo(ad) {
  pencereKapat(); if (rehber) rehberBitir(false);
  const kur = (m, hedef, satirlar, yazilan) => {
    mod = m; oyun = { kelime: hedef, kategori: 'Su ve kıyıyla ilgili', satirlar: satirlar.map(w => ({ kelime: w, sonuc: degerlendir(w, hedef) })), yazilan, bitti: false, kazandi: false, ipucu: null };
    ekran('oyun'); tahtaKur(); ciz();
  };
  const M = k.maraton;
  if (ad === 'ortasi') return kur('gunluk', 'DENİZ', ['KALEM', 'SEBZE'], 'DEN');
  if (ad === 'gecersiz') { kur('gunluk', 'DENİZ', ['KALEM'], 'DENZİ'); return setTimeout(gonder, 300); }
  if (ad === 'ipucu') { kur('gunluk', 'DENİZ', ['KALEM'], ''); return setTimeout(ipucuAc, 300); }
  if (ad === 'kazan') { kur('gunluk', 'DENİZ', ['KALEM', 'SEBZE'], 'DENİZ'); return setTimeout(gonder, 400); }
  if (ad === 'kaybet') { kur('gunluk', 'DENİZ', ['KALEM', 'SEBZE', 'DEMİR', 'DELİL', 'DENGE'], 'DERİN'); return setTimeout(gonder, 400); }
  if (ad.startsWith('seri')) { M.ustuste = +ad.slice(4) - 1; M.rekor = Math.max(M.rekor, 9, M.ustuste + 1); kur('maraton', 'DENİZ', ['KALEM'], 'DENİZ'); return setTimeout(gonder, 400); }
  if (ad === 'rekor') { M.ustuste = M.rekor = 7; kur('maraton', 'DENİZ', ['KALEM'], 'DENİZ'); return setTimeout(gonder, 400); }
  if (ad === 'bitti') { M.ustuste = 4; kur('maraton', 'DENİZ', ['KALEM', 'SEBZE', 'DEMİR', 'DELİL', 'DENGE'], 'DERİN'); return setTimeout(gonder, 400); }
}
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('sw.js').catch(() => {});
window.WF = { k, oyunAc, senaryo, durum: () => ({ mod, oyun }) };
