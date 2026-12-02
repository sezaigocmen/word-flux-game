// İlerleme ve istatistik telefonda (localStorage) saklanır. Okunamazsa oyun yine çalışır.
const ANAHTAR = 'word-flux-kayit-v1';

export const VARSAYILAN = () => ({
  ilkOyunBitti: false,
  gunluk: null, // { tarih, kelime, satirlar: [{kelime, sonuc}], bitti, kazandi, ipucu }
  ist: { oynanan: 0, kazanilan: 0, seri: 0, enIyi: 0, dagilim: [0, 0, 0, 0, 0, 0], ipuclu: 0, sonKazanma: null },
  maraton: { ustuste: 0, rekor: 0, toplam: 0, oyun: null },
  ayar: { muzik: 30, efekt: 80, muzikKapali: false, efektKapali: false, titresim: true, azHareket: null, kontrast: false },
});

export function yukle() {
  try {
    const k = JSON.parse(localStorage.getItem(ANAHTAR));
    if (!k) return VARSAYILAN();
    const v = VARSAYILAN();
    return { ...v, ...k, ist: { ...v.ist, ...k.ist }, maraton: { ...v.maraton, ...k.maraton }, ayar: { ...v.ayar, ...k.ayar } };
  } catch { return VARSAYILAN(); }
}

export function kaydet(k) {
  try { localStorage.setItem(ANAHTAR, JSON.stringify(k)); } catch { /* gizli sekme vb. */ }
}

// Gün farkı (yerel takvim)
const gunFarki = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);

// Günlük oyun bitince istatistik güncellenir. Seri art arda kazanılan günleri sayar.
export function gunlukBitti(k, kazandi, tahminSayisi, ipucu, tarih) {
  const s = k.ist;
  s.oynanan++;
  if (ipucu) s.ipuclu++;
  if (kazandi) {
    s.kazanilan++;
    s.dagilim[tahminSayisi - 1]++;
    s.seri = s.sonKazanma && gunFarki(s.sonKazanma, tarih) === 1 ? s.seri + 1 : 1;
    s.sonKazanma = tarih;
    s.enIyi = Math.max(s.enIyi, s.seri);
  } else s.seri = 0;
}

// Karşılamada gösterilen seri: dün ya da bugün kazanılmadıysa kopmuştur.
export function guncelSeri(k, bugun) {
  const s = k.ist;
  if (!s.sonKazanma) return 0;
  return gunFarki(s.sonKazanma, bugun) <= 1 ? s.seri : 0;
}
